import type { NextRequest } from "next/server";
import { z } from "zod";
import { isObjectIdOrHexString } from "mongoose";
import { ApiError } from "@/errors/api-error";
import { sendEmail } from "@/helpers/sendEmail";
import { getMushakEmailTemplate } from "@/modules/message-settings/message-settings.service";
import { renderMushakEmail } from "@/modules/message-settings/mushak-email-template";
import { renderTaxDocumentPdf } from "@/modules/pdf/tax-document-pdf";
import Supplier from "@/modules/supplier/supplier.model";
import TaxDocument from "./tax-document.model";
import taxDocumentServices from "./tax-document.service";

const loadDelivery = async (id: string, ownerId?: string) => {
  if (!isObjectIdOrHexString(id))
    throw new ApiError(404, "Mushak 6.6 certificate not found");
  const scope = {
    _id: id,
    documentType: "mushak-6.6",
    status: "issued" as const,
    ...(ownerId ? { createdBy: ownerId } : {}),
  };
  const document = await TaxDocument.findOne(scope)
    .select(
      "documentNumber items.supplierId items.supplierName items.supplierAddress supplierDelivery",
    )
    .lean();
  if (!document) throw new ApiError(404, "Mushak 6.6 certificate not found");

  const first = document.items?.[0];
  const supplierId = String(first?.supplierId ?? "");
  if (
    !isObjectIdOrHexString(supplierId) ||
    !document.items.every((item) => String(item.supplierId) === supplierId)
  ) {
    throw new ApiError(
      409,
      "Email requires a certificate issued to one supplier.",
    );
  }
  const supplier = await Supplier.findById(supplierId)
    .select("primaryEmail")
    .lean();
  const email = z.email().safeParse(supplier?.primaryEmail?.trim());
  return {
    document,
    scope,
    supplierId,
    recipient: {
      name: String(first.supplierName || ""),
      email: email.success ? email.data : null,
      documentNumber: document.documentNumber,
      delivery: document.supplierDelivery,
    },
  };
};

export async function getMushakEmailRecipient(id: string, ownerId?: string) {
  return (await loadDelivery(id, ownerId)).recipient;
}

export async function sendMushakToSupplier(
  id: string,
  expectedEmail: string,
  userId: string,
  ownerId: string | undefined,
  request: NextRequest,
) {
  const { document, scope, supplierId, recipient } = await loadDelivery(
    id,
    ownerId,
  );
  if (!recipient.email || recipient.email !== expectedEmail)
    throw new ApiError(
      409,
      "The saved supplier email is missing or has changed. Review the recipient again.",
    );

  const claim = {
    ...scope,
    "supplierDelivery.status": { $nin: ["sending", "sent"] as const },
  };
  const delivery = {
    status: "sending" as const,
    email: recipient.email,
    sentBy: userId,
  };
  const locked = await TaxDocument.updateOne(claim, {
    $set: { supplierDelivery: delivery },
  });
  if (!locked.matchedCount)
    throw new ApiError(
      409,
      "This certificate email is already sent or in progress.",
    );

  try {
    request.headers.delete("x-document-share");
    const certificate = await taxDocumentServices.getPublicTaxDocumentById(
      id,
      request,
    );
    // A pooled deposit can include amounts for other suppliers.
    certificate.challanSnapshots = certificate.challanSnapshots?.map(
      (challan) => ({
        ...challan,
        totalAmount: challan.certificateAmount,
        paymentReference: undefined,
        remarks: undefined,
      }),
    );
    const pdf = await renderTaxDocumentPdf(id, certificate, false, true);
    const [template, supplier] = await Promise.all([
      getMushakEmailTemplate(),
      Supplier.findById(supplierId).select("primaryEmail").lean(),
    ]);
    if (supplier?.primaryEmail?.trim() !== expectedEmail)
      throw new ApiError(
        409,
        "The saved supplier email changed. Review the recipient again.",
      );

    const number = document.documentNumber;
    const { subject, html } = renderMushakEmail(template, {
      "certificate.number": number,
      "supplier.name": recipient.name,
      "supplier.email": recipient.email,
      "supplier.bin": certificate.items[0]?.supplierBinNumber,
      "supplier.address": document.items[0]?.supplierAddress,
      "company.name": certificate.companySnapshot.legalName,
      "company.bin": certificate.companySnapshot.bin,
      "company.address": certificate.companySnapshot.address,
    });
    await sendEmail(
      recipient.email,
      subject,
      html,
      [
        {
          filename: `Mushak-6.6-${number.replace(/[^a-zA-Z0-9._-]+/g, "-")}.pdf`,
          content: pdf,
          contentType: "application/pdf",
        },
      ],
    );
  } catch (error) {
    await TaxDocument.updateOne(scope, {
      $set: { "supplierDelivery.status": "failed" },
    });
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      503,
      "The certificate could not be emailed. Check PDF rendering and SMTP configuration.",
    );
  }

  const sent = { ...delivery, status: "sent" as const, sentAt: new Date() };
  await TaxDocument.updateOne(scope, { $set: { supplierDelivery: sent } });
  return sent;
}
