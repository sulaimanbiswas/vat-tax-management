import { subYears } from "date-fns";
import { documentOutputSettings } from "@/lib/paper-sizes";
import { literalSearch } from "@/helpers/paginationHelper";
import { buildTdsRecipients, recoverTdsRecipients } from "./tds-snapshot";
import { createHash, randomBytes } from "node:crypto";
import { isObjectIdOrHexString } from "mongoose";
import Challan from "@/modules/challan/challan.model";
import {
  snapshotChallans,
  type ChallanSnapshot,
} from "@/modules/challan/challan-snapshot";
import User from "@/modules/user/user.model";
import Supplier from "@/modules/supplier/supplier.model";
import VatCode from "@/modules/vat-code/vat-code.model";
import { ApiError } from "@/errors/api-error";
import { createDateInTimezone } from "@/helpers/date-time";
import companySettingsServices, {
  formatSettingsAddress,
} from "@/modules/company-settings/company-settings.service";
import documentSettingsServices from "@/modules/document-settings/document-settings.service";
import type { DocumentSettingsPayload } from "@/modules/document-settings/document-settings.validation";
import {
  embedDocumentAsset,
  migrateDataUrlAsset,
} from "@/modules/upload/upload.service";
import VdsTds from "@/modules/vds-tds/vds-tds.model";
import TaxDocumentCounter from "./tax-document-counter.model";
import { IGenerateTaxDocumentPayload } from "./tax-document.interface";
import TaxDocument from "./tax-document.model";
import { authenticateRequest } from "@/proxy/auth.proxy";
import { checkPermission } from "@/helpers/checkPermission";
import { PERMISSIONS } from "@/constants/permission";
import type { NextRequest } from "next/server";
import siteSettingsServices from "@/modules/site-settings/site-settings.service";
import { sendEmail } from "@/helpers/sendEmail";
import { escapeHtml } from "@/lib/escape-html";

const getIssuerSnapshot = async (userId: string) => {
  const user = await User.findById(userId)
    .select("name designation phone email withholdingId signatureUrl sealUrl")
    .lean();
  if (!user) return undefined;
  return {
    name: user.name,
    designation: user.designation,
    phone: user.phone,
    email: user.email,
    withholdingId: user.withholdingId,
    signatureUrl: user.signatureUrl,
    sealUrl: user.sealUrl,
  };
};

const round = (value: number) => Number(value.toFixed(2));

export const getPreviousCalendarMonth = (
  timezone: string,
  referenceDate = new Date(),
) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(referenceDate);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const previousMonth = month === 1 ? 12 : month - 1;
  const previousYear = month === 1 ? year - 1 : year;
  const lastDay = new Date(previousYear, previousMonth, 0).getDate();
  return {
    start: `${previousYear}-${String(previousMonth).padStart(2, "0")}-01`,
    end: `${previousYear}-${String(previousMonth).padStart(2, "0")}-${lastDay}`,
  };
};

const getFiscalYear = (date: Date, startMonth: number, timezone: string) => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const startYear = month >= startMonth ? year : year - 1;
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, "0")}`;
};

const createCertificate = async (
  payload: IGenerateTaxDocumentPayload,
  userId: string,
  restrictToOwnRecords: boolean,
) => {
  const isTds = payload.documentType === "tds-certificate";
  const label = isTds ? "TDS certificate" : "Mushak 6.6";
  const [companySettings, documentSettings] = await Promise.all([
    companySettingsServices.getCompanySettings(),
    documentSettingsServices.getDocumentSettings(),
  ]);
  const requiresBin =
    !isTds && documentSettings.compliance.requireBinForMushak66;

  if (
    !companySettings.company?.legalName ||
    (requiresBin && !companySettings.tax?.bin) ||
    !companySettings.registeredAddress?.addressLine1
  ) {
    throw new ApiError(
      400,
      `Complete legal name, ${requiresBin ? "BIN and " : ""}registered address in Company Settings before issuing ${label}`,
    );
  }
  const issuerSnapshot = await getIssuerSnapshot(userId);
  if (!isTds && !issuerSnapshot) {
    throw new ApiError(400, "The user issuing Mushak 6.6 could not be found.");
  }
  if (
    !isTds &&
    documentSettings.compliance.requireAuthorizedOfficer &&
    (!issuerSnapshot?.name?.trim() || !issuerSnapshot.designation?.trim())
  ) {
    throw new ApiError(
      400,
      "Add your name and designation to your user profile before issuing Mushak 6.6.",
    );
  }

  const suppliedFilters = Object.fromEntries(
    Object.entries(payload.filters || {}).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
  const hasFilters = Object.keys(suppliedFilters).length > 0;
  const effectiveFilters = { ...suppliedFilters };
  const selectionMode = hasFilters ? "filtered" : "previous-month";

  if (!hasFilters) {
    const previousMonth = getPreviousCalendarMonth(
      documentSettings.fiscal.timezone,
    );
    effectiveFilters.startFrom = previousMonth.start;
    effectiveFilters.endTo = previousMonth.end;
  }

  if (
    effectiveFilters.startFrom &&
    effectiveFilters.endTo &&
    effectiveFilters.startFrom > effectiveFilters.endTo
  ) {
    throw new ApiError(400, "Start date cannot be after end date");
  }

  const query: Record<string, any> = {
    isDeleted: { $ne: true },
  };
  effectiveFilters.status = "finalized";
  query[isTds ? "tdsAmount" : "vdsAmount"] = { $gt: 0 };
  if (!isTds) {
    query.isMfgStd = { $ne: true };
    query.vatRate = { $gt: 0 };
    query.isIncludedInVat = true;
  }
  if (restrictToOwnRecords) query.createdBy = userId;
  for (const field of [
    "supplierId",
    "vatCodeId",
    "supplyType",
    "status",
  ] as const) {
    if (effectiveFilters[field]) query[field] = effectiveFilters[field];
  }
  if (effectiveFilters.searchTerm) {
    query.$or = [
      "supplierName",
      "supplierBinNumber",
      "invoiceNo",
      "mushakNo",
      ...(isTds ? ["supplierAddress", "vatServiceCode"] : []),
    ].map((field) => ({
      [field]: {
        $regex: literalSearch(effectiveFilters.searchTerm),
        $options: "i",
      },
    }));
  }
  if (effectiveFilters.startFrom || effectiveFilters.endTo) {
    query.invoiceDate = {};
    if (effectiveFilters.startFrom) {
      query.invoiceDate.$gte = createDateInTimezone(
        effectiveFilters.startFrom,
        false,
        documentSettings.fiscal.timezone,
      );
    }
    if (effectiveFilters.endTo) {
      query.invoiceDate.$lte = createDateInTimezone(
        effectiveFilters.endTo,
        true,
        documentSettings.fiscal.timezone,
      );
    }
  }

  const records = await VdsTds.find(query)
    .select(
      "supplierId vatCodeId supplierName supplierBinNumber supplierAddress vatServiceCode supplyType mushakNo mushakDate invoiceNo invoiceDate invoiceAmount vatRate taxRate vdsAmount tdsAmount netPayableAmount status createdBy createdAt",
    )
    .sort({ invoiceDate: 1, createdAt: 1 })
    .lean();

  if (!records.length) {
    const period =
      selectionMode === "previous-month"
        ? "for the previous calendar month"
        : "for the selected filters";
    const eligibility = isTds
      ? "Use finalized assessments with a positive TDS amount."
      : "Use finalized assessments with VAT included, a positive VAT rate and VDS amount, and Manufacturer / Standard set to No.";
    throw new ApiError(
      404,
      `No eligible assessments ${period} for ${label}. ${eligibility}`,
    );
  }

  const taxType = isTds ? "tds" : "vds";
  const linkedChallans = await Challan.find({
    taxType,
    "records.sourceRecordId": { $in: records.map((record) => record._id) },
  })
    .sort({ date: 1, number: 1 })
    .lean();
  const allocations = new Map(
    linkedChallans.flatMap((challan) =>
      challan.records.map((row) => [String(row.sourceRecordId), row] as const),
    ),
  );
  for (const record of records) {
    const allocation = allocations.get(String(record._id));
    // Mushak 6.6 can be issued before a VDS deposit is recorded.
    if (!isTds && !allocation) continue;
    if (
      !allocation ||
      Math.round(allocation.amount * 100) !==
        Math.round(Number(record[isTds ? "tdsAmount" : "vdsAmount"] || 0) * 100)
    ) {
      throw new ApiError(
        400,
        `Add a matching ${taxType.toUpperCase()} challan for ${record.invoiceNo || record._id} before issuing the certificate`,
      );
    }
  }
  const challanSnapshots = snapshotChallans(
    linkedChallans,
    records.map((record) => String(record._id)),
    taxType,
  );
  let tdsRecipients;
  if (isTds) {
    const [suppliers, services] = await Promise.all([
      Supplier.find({
        _id: { $in: records.map((record) => record.supplierId) },
      })
        .select("companyName tinNumber address.billing")
        .lean(),
      VatCode.find({ _id: { $in: records.map((record) => record.vatCodeId) } })
        .select("serviceName section")
        .lean(),
    ]);
    tdsRecipients = buildTdsRecipients(records, suppliers, services);
    for (const recipient of tdsRecipients) {
      recipient.challans = snapshotChallans(
        linkedChallans,
        recipient.items.map((item) => item.sourceRecordId),
        "tds",
      );
      for (const item of recipient.items)
        item.deductionDate = allocations.get(
          item.sourceRecordId,
        )?.deductionDate;
    }
  }
  const issueDate = new Date();
  const fiscalYear = getFiscalYear(
    issueDate,
    documentSettings.fiscal.fiscalYearStartMonth,
    documentSettings.fiscal.timezone,
  );
  const counterKey = documentSettings.numbering.resetSequenceEachFiscalYear
    ? `${payload.documentType}:${fiscalYear}`
    : `${payload.documentType}:continuous`;
  const latest = await TaxDocument.findOne({
    documentType: payload.documentType,
    ...(documentSettings.numbering.resetSequenceEachFiscalYear
      ? { fiscalYear }
      : {}),
  })
    .sort({ sequence: -1 })
    .select("sequence")
    .lean();
  await TaxDocumentCounter.updateOne(
    { key: counterKey },
    {
      $max: {
        sequence: Math.max(
          latest?.sequence ?? 0,
          isTds ? 0 : documentSettings.numbering.mushak66NextSequence - 1,
        ),
      },
    },
    { upsert: true, setDefaultsOnInsert: false },
  );
  const counter = await TaxDocumentCounter.findOneAndUpdate(
    { key: counterKey },
    { $inc: { sequence: 1 } },
    { returnDocument: "after" },
  );
  if (!counter) throw new ApiError(500, "Failed to generate document number");
  const sequence = Number(counter.sequence);
  const documentNumber = [
    isTds ? "TDS" : documentSettings.numbering.mushak66Prefix,
    fiscalYear,
    String(sequence).padStart(documentSettings.numbering.sequencePadding, "0"),
  ].join("/");

  const companySnapshot = {
    legalName: companySettings.company.legalName,
    tradingName: companySettings.company.tradingName,
    nameBangla: companySettings.company.nameBangla,
    bin: companySettings.tax.bin,
    tin: companySettings.tax.tin,
    address: formatSettingsAddress(companySettings.registeredAddress),
    registeredAddress: companySettings.registeredAddress,
    nbrJurisdiction: companySettings.nbrJurisdiction,
    authorizedOfficer: isTds
      ? companySettings.authorizedOfficer
      : {
          name: issuerSnapshot?.name,
          designation: issuerSnapshot?.designation,
        },
    governmentLogoUrl: documentSettings.assets.governmentLogoUrl,
    companyLogoUrl: documentSettings.assets.companyLogoUrl,
    signatureUrl: isTds
      ? documentSettings.assets.signatureUrl
      : issuerSnapshot?.signatureUrl || documentSettings.assets.signatureUrl,
    sealUrl: isTds
      ? documentSettings.assets.sealUrl
      : issuerSnapshot?.sealUrl || documentSettings.assets.sealUrl,
    footerNote: documentSettings.printing.footerNote,
    printSettings: documentSettings.printing,
    fiscalSettings: documentSettings.fiscal,
  };

  const tdsSections = new Map(
    tdsRecipients?.flatMap((recipient) =>
      recipient.items.map(
        (item) => [item.sourceRecordId, item.section] as const,
      ),
    ),
  );
  const items = records.map((record) => ({
    deductionDate: allocations.get(String(record._id))?.deductionDate,
    ...(isTds ? { section: tdsSections.get(String(record._id)) } : {}),
    sourceRecordId: record._id,
    supplierId: record.supplierId,
    supplierName: record.supplierName,
    supplierBinNumber: record.supplierBinNumber,
    supplierAddress: record.supplierAddress,
    vatCodeId: record.vatCodeId,
    vatServiceCode: record.vatServiceCode,
    supplyType: record.supplyType,
    mushak63No: record.mushakNo,
    mushak63Date: record.mushakDate,
    invoiceNo: record.invoiceNo,
    invoiceDate: record.invoiceDate,
    createdAt: record.createdAt,
    invoiceAmount: record.invoiceAmount || 0,
    vatRate: record.vatRate || 0,
    taxRate: record.taxRate,
    vatAmount: record.vdsAmount || 0,
    vdsAmount: record.vdsAmount || 0,
    tdsAmount: record.tdsAmount || 0,
    netPayableAmount: record.netPayableAmount || 0,
    sourceStatus: record.status,
  }));

  const totals = items.reduce(
    (sum, item) => ({
      recordCount: sum.recordCount + 1,
      invoiceAmount: sum.invoiceAmount + Number(item.invoiceAmount),
      vatAmount: sum.vatAmount + Number(item.vatAmount),
      vdsAmount: sum.vdsAmount + Number(item.vdsAmount),
      tdsAmount: sum.tdsAmount + Number(item.tdsAmount),
      netPayableAmount: sum.netPayableAmount + Number(item.netPayableAmount),
    }),
    {
      recordCount: 0,
      invoiceAmount: 0,
      vatAmount: 0,
      vdsAmount: 0,
      tdsAmount: 0,
      netPayableAmount: 0,
    },
  );
  for (const key of [
    "invoiceAmount",
    "vatAmount",
    "vdsAmount",
    "tdsAmount",
    "netPayableAmount",
  ] as const) {
    totals[key] = round(totals[key]);
  }

  const document = await TaxDocument.create({
    challanSnapshots,
    documentType: payload.documentType,
    ...(isTds ? { tdsRecipients, issuerSnapshot } : {}),
    documentNumber,
    sequence,
    fiscalYear,
    issueDate,
    periodStart: effectiveFilters.startFrom
      ? createDateInTimezone(
          effectiveFilters.startFrom,
          false,
          documentSettings.fiscal.timezone,
        )
      : undefined,
    periodEnd: effectiveFilters.endTo
      ? createDateInTimezone(
          effectiveFilters.endTo,
          true,
          documentSettings.fiscal.timezone,
        )
      : undefined,
    selectionMode,
    filters: effectiveFilters,
    companySnapshot,
    items,
    sourceRecordIds: records.map((record) => record._id),
    totals,
    status: "issued",
    createdBy: userId,
  });
  const { emailOnDocumentIssue, complianceEmail } =
    documentSettings.notifications;
  if (emailOnDocumentIssue) {
    try {
      const recipient =
        complianceEmail ||
        (await siteSettingsServices.getSiteSettings()).general.adminEmail;
      if (recipient) {
        await sendEmail(
          recipient,
          `${label} issued`,
          `<p>${escapeHtml(label)} ${escapeHtml(documentNumber)} has been issued.</p>`,
        );
      }
    } catch {
      // A failed notification must not trigger duplicate issuance.
    }
  }
  return document;
};

const generateTaxDocument = async (
  payload: IGenerateTaxDocumentPayload,
  userId: string,
  restrictToOwnRecords: boolean,
) => {
  if (["mushak-6.6", "tds-certificate"].includes(payload.documentType)) {
    return createCertificate(payload, userId, restrictToOwnRecords);
  }
  throw new ApiError(400, "Unsupported tax document type");
};

const getTaxDocumentById = async (
  id: string,
  userId: string,
  canReadAll: boolean,
  extraScope: Record<string, unknown> = {},
) => {
  const query: Record<string, unknown> = { _id: id, ...extraScope };
  if (!canReadAll) query.createdBy = userId;
  const result = await TaxDocument.findOne(query);
  if (!result) throw new ApiError(404, "Tax document not found");

  const recoverRecipients =
    result.documentType === "tds-certificate" &&
    !result.tdsDetails &&
    !result.tdsRecipients?.length &&
    result.items?.length > 0;
  if (recoverRecipients) {
    result.tdsRecipients = recoverTdsRecipients(result.items);
    result.markModified("tdsRecipients");
  }

  const snapshot = (result.companySnapshot || {}) as Record<string, any>;
  const isLegacySnapshot = !Object.prototype.hasOwnProperty.call(
    snapshot,
    "printSettings",
  );

  let snapshotChanged = false;
  let resolvedSnapshot = snapshot;

  if (isLegacySnapshot) {
    const settings = await documentSettingsServices.getDocumentSettings();
    resolvedSnapshot = {
      ...snapshot,
      governmentLogoUrl:
        snapshot.governmentLogoUrl ||
        snapshot.logoUrl ||
        settings.assets.governmentLogoUrl,
      companyLogoUrl: snapshot.companyLogoUrl || settings.assets.companyLogoUrl,
      signatureUrl: snapshot.signatureUrl || settings.assets.signatureUrl,
      sealUrl: snapshot.sealUrl || settings.assets.sealUrl,
      footerNote: snapshot.footerNote || settings.printing.footerNote,
      printSettings: settings.printing,
    };
    snapshotChanged = true;
  }

  if (
    resolvedSnapshot.governmentLogoUrl === "/images/bd-govt-logo.png" ||
    (!resolvedSnapshot.governmentLogoUrl &&
      resolvedSnapshot.logoUrl === "/images/bd-govt-logo.png")
  ) {
    const settings = await documentSettingsServices.getDocumentSettings();
    resolvedSnapshot = {
      ...resolvedSnapshot,
      governmentLogoUrl: settings.assets.governmentLogoUrl,
    };
    snapshotChanged = true;
  }

  if (!extraScope.shareTokenDigest) {
    const migratedAssets = {
      governmentLogoUrl: await migrateDataUrlAsset(
        resolvedSnapshot.governmentLogoUrl || resolvedSnapshot.logoUrl,
        "document-assets",
        "government-emblem",
      ),
      companyLogoUrl: await migrateDataUrlAsset(
        resolvedSnapshot.companyLogoUrl,
        "document-assets",
        "company-logo",
      ),
      signatureUrl: await migrateDataUrlAsset(
        resolvedSnapshot.signatureUrl,
        "document-assets",
        "authorized-signature",
      ),
      sealUrl: await migrateDataUrlAsset(
        resolvedSnapshot.sealUrl,
        "document-assets",
        "official-seal",
      ),
    };
    if (
      Object.keys(migratedAssets).some(
        (key) =>
          migratedAssets[key as keyof typeof migratedAssets] !==
          resolvedSnapshot[key],
      )
    ) {
      resolvedSnapshot = { ...resolvedSnapshot, ...migratedAssets };
      snapshotChanged = true;
    }
  }

  if (snapshotChanged) {
    result.companySnapshot = resolvedSnapshot;
    result.markModified("companySnapshot");
  }
  if (!extraScope.shareTokenDigest && (snapshotChanged || recoverRecipients))
    await result.save();

  const document = result.toObject();
  if (
    !extraScope.shareTokenDigest &&
    document.documentType === "tds-certificate" &&
    !document.issuerSnapshot
  ) {
    document.issuerSnapshot = await getIssuerSnapshot(
      String(document.createdBy),
    );
  }
  if (document.documentType === "tds-certificate" && document.tdsRecipients) {
    const missingDates = document.tdsRecipients.flatMap((recipient) =>
      recipient.items
        .filter((item) => !item.createdAt)
        .map((item) => item.sourceRecordId),
    );
    if (missingDates.length) {
      const sources = await VdsTds.find({ _id: { $in: missingDates } })
        .select("createdAt")
        .lean();
      const dates = new Map(
        sources.map((source) => [String(source._id), source.createdAt]),
      );
      for (const recipient of document.tdsRecipients) {
        for (const item of recipient.items) {
          item.createdAt ??= dates.get(item.sourceRecordId);
        }
      }
    }
  }
  return document;
};

const getTaxDocuments = async (
  page: number,
  limit: number,
  userId: string,
  canReadAll: boolean,
  documentType?: string,
) => {
  const query: Record<string, unknown> = {};
  if (!canReadAll) query.createdBy = userId;
  if (documentType) query.documentType = documentType;
  const [data, total] = await Promise.all([
    TaxDocument.find(query)
      .select(
        "-items -companySnapshot -sourceRecordIds -tdsRecipients -tdsDetails",
      )
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("createdBy", "name email")
      .lean(),
    TaxDocument.countDocuments(query),
  ]);
  return { data, meta: { page, limit, total } };
};

const deleteTaxDocument = async (id: string, ownerId?: string) => {
  const { compliance } = await documentSettingsServices.getDocumentSettings();
  const scope = {
    _id: id,
    ...(ownerId === undefined ? {} : { createdBy: ownerId }),
  };
  const cutoff = subYears(new Date(), compliance.certificateRetentionYears);
  const document = await TaxDocument.findOneAndDelete({
    ...scope,
    $or: [{ status: { $ne: "issued" } }, { issueDate: { $lte: cutoff } }],
  });
  if (!document) {
    if (await TaxDocument.exists(scope)) {
      throw new ApiError(
        409,
        `Issued certificates must be retained for ${compliance.certificateRetentionYears} years.`,
      );
    }
    throw new ApiError(404, "Generated tax document not found");
  }

  return document.toObject();
};

const shareDigest = (token: string) =>
  createHash("sha256").update(token).digest("hex");
const issuedDocumentScope = {
  status: "issued" as const,
  documentType: { $in: ["mushak-6.6", "tds-certificate"] },
};

const updateDocumentShare = async (
  id: string,
  ownerId: string | undefined,
  action: "issue" | "revoke",
) => {
  if (!isObjectIdOrHexString(id))
    throw new ApiError(404, "Issued tax document not found");
  const scope = {
    _id: id,
    ...issuedDocumentScope,
    ...(ownerId ? { createdBy: ownerId } : {}),
  };
  if (action === "revoke") {
    const result = await TaxDocument.updateOne(scope, {
      $unset: { shareTokenDigest: 1, shareExpiresAt: 1 },
    });
    if (!result.matchedCount)
      throw new ApiError(404, "Issued tax document not found");
    return null;
  }

  const document = await TaxDocument.findOne(scope)
    .select("documentType items.supplierId tdsRecipients.supplierId tdsDetails")
    .lean();
  if (!document) throw new ApiError(404, "Issued tax document not found");
  const recipients = document.tdsRecipients?.length
    ? document.tdsRecipients
    : document.items;
  const supplierId = recipients[0]?.supplierId;
  if (
    (!supplierId ||
      !recipients.every(
        (recipient) => String(recipient.supplierId) === String(supplierId),
      )) &&
    !(
      document.tdsDetails &&
      !document.tdsRecipients?.length &&
      !document.items.length
    )
  ) {
    throw new ApiError(
      409,
      "External sharing requires an issued document for one supplier.",
    );
  }

  const token = randomBytes(32).toString("base64url");
  const shareExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const result = await TaxDocument.updateOne(scope, {
    $set: { shareTokenDigest: shareDigest(token), shareExpiresAt },
  });
  if (!result.matchedCount)
    throw new ApiError(404, "Issued tax document not found");
  return {
    token,
    expiresAt: shareExpiresAt,
    documentType: document.documentType,
  };
};

const certificateChallans = (challans?: ChallanSnapshot[]) =>
  challans?.map(
    ({
      number,
      date,
      bank,
      branch,
      economicCode,
      paymentReference,
      totalAmount,
      certificateAmount,
      remarks,
    }) => ({
      number,
      date,
      bank,
      branch,
      economicCode,
      paymentReference,
      totalAmount,
      certificateAmount,
      remarks,
    }),
  );

const getPublicTaxDocumentById = async (id: string, request: NextRequest) => {
  if (!isObjectIdOrHexString(id))
    throw new ApiError(404, "Issued tax document not found");
  const token = request.headers.get("x-document-share");
  let canReadAll = true;
  let userId = "";
  let scope: Record<string, unknown> = issuedDocumentScope;
  if (token !== null) {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token))
      throw new ApiError(404, "Issued tax document not found");
    scope = {
      ...issuedDocumentScope,
      shareTokenDigest: shareDigest(token),
      shareExpiresAt: { $gt: new Date() },
    };
  } else {
    await authenticateRequest(request);
    canReadAll = checkPermission(
      request,
      [PERMISSIONS.READ_ALL_TAX_DOCUMENT],
      false,
    );
    if (!canReadAll)
      checkPermission(request, [PERMISSIONS.READ_OWN_TAX_DOCUMENT]);
    userId = request.headers.get("x-user-id")!;
  }
  const [document, { printing }] = await Promise.all([
    getTaxDocumentById(id, userId, canReadAll, scope),
    documentSettingsServices.getDocumentSettings(),
  ]);
  const snapshot = document.companySnapshot || {};
  const officer = snapshot.authorizedOfficer as
    | { name?: string; designation?: string; mobile?: string; email?: string }
    | undefined;
  const issuer = document.issuerSnapshot;
  const [
    governmentLogoUrl,
    companyLogoUrl,
    signatureUrl,
    sealUrl,
    issuerSignature,
    issuerSeal,
  ] = await Promise.all([
    embedDocumentAsset(snapshot.governmentLogoUrl || snapshot.logoUrl),
    embedDocumentAsset(snapshot.companyLogoUrl),
    embedDocumentAsset(snapshot.signatureUrl),
    embedDocumentAsset(snapshot.sealUrl),
    embedDocumentAsset(issuer?.signatureUrl),
    embedDocumentAsset(issuer?.sealUrl),
  ]);

  return {
    _id: document._id,
    outputSettings: documentOutputSettings(printing),
    documentType: document.documentType,
    documentNumber: document.documentNumber,
    issueDate: document.issueDate,
    issuerSnapshot: issuer && {
      name: issuer.name,
      designation: issuer.designation,
      phone: issuer.phone,
      email: issuer.email,
      withholdingId: issuer.withholdingId,
      signatureUrl: issuerSignature,
      sealUrl: issuerSeal,
    },
    tdsDetails: document.tdsDetails,
    tdsRecipients: document.tdsRecipients?.map((recipient) => ({
      name: recipient.name,
      address: recipient.address,
      tin: recipient.tin,
      total: recipient.total,
      challans: certificateChallans(recipient.challans),
      items: recipient.items.map(
        ({
          deductionDate,
          invoiceNo,
          invoiceDate,
          description,
          serviceCode,
          section,
          taxRate,
          amount,
          sourceStatus,
        }) => ({
          deductionDate,
          invoiceNo,
          invoiceDate,
          description,
          serviceCode,
          section,
          taxRate,
          amount,
          sourceStatus,
        }),
      ),
    })),
    challanSnapshots: certificateChallans(document.challanSnapshots),
    companySnapshot: {
      legalName: snapshot.legalName,
      tradingName: snapshot.tradingName,
      nameBangla: snapshot.nameBangla,
      bin: snapshot.bin,
      tin: snapshot.tin,
      address:
        typeof snapshot.address === "string" ? snapshot.address : undefined,
      authorizedOfficer: {
        name: officer?.name,
        designation: officer?.designation,
        ...(document.documentType === "tds-certificate"
          ? {
              mobile: officer?.mobile,
              email: officer?.email,
            }
          : {}),
      },
      governmentLogoUrl,
      companyLogoUrl,
      signatureUrl,
      sealUrl,
      footerNote: snapshot.footerNote,
      printSettings: snapshot.printSettings as
        Partial<DocumentSettingsPayload["printing"]> | undefined,
      fiscalSettings: snapshot.fiscalSettings as
        Partial<DocumentSettingsPayload["fiscal"]> | undefined,
    },
    items: (document.items || []).map((item: Record<string, any>) => ({
      supplierName: item.supplierName,
      supplierBinNumber: item.supplierBinNumber,
      mushak63No: item.mushak63No,
      mushak63Date: item.mushak63Date,
      invoiceNo: item.invoiceNo,
      invoiceDate: item.invoiceDate,
      invoiceAmount: item.invoiceAmount,
      vatAmount: item.vatAmount,
      vdsAmount: item.vdsAmount,
      ...(document.documentType === "tds-certificate"
        ? { tdsAmount: item.tdsAmount }
        : {}),
    })),
    totals: document.totals,
    status: document.status,
    createdAt: document.createdAt,
  };
};

export type TaxDocumentCertificate = Awaited<
  ReturnType<typeof getPublicTaxDocumentById>
>;

const taxDocumentServices = {
  generateTaxDocument,
  getTaxDocumentById,
  getPublicTaxDocumentById,
  updateDocumentShare,
  getTaxDocuments,
  deleteTaxDocument,
};

export default taxDocumentServices;
