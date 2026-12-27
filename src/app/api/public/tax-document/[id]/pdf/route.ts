import dbConnect from "@/config/dbConnect";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";
import { enforceRateLimit } from "@/modules/auth/auth.service";
import { renderTaxDocumentPdf } from "@/modules/pdf/tax-document-pdf";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { catchPublicAsync } from "@/shared/catchAsync";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export const GET = catchPublicAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();
    const { id } = await params;
    await enforceRateLimit(
      `pdf:network:${getTrackingInfo(request).ipAddress}`,
      30,
      60_000,
    );
    const document = await taxDocumentServices.getPublicTaxDocumentById(
      id,
      request,
    );
    await enforceRateLimit(`pdf:document:${id}`, 6, 60_000);
    const pdf = await renderTaxDocumentPdf(id, document, request.headers.has("x-document-share"));
    const safeNumber = String(document.documentNumber).replace(
      /[^a-zA-Z0-9._-]+/g,
      "-",
    );

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(pdf.length),
        "Content-Disposition": `attachment; filename="${document.documentType === "tds-certificate" ? "TDS" : "Mushak-6.6"}-${safeNumber}.pdf"`,
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
);
