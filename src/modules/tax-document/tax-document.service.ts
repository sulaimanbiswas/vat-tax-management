import { ApiError } from "@/errors/api-error";
import { createDateInTimezone } from "@/helpers/date-time";
import companySettingsServices, {
  formatSettingsAddress,
} from "@/modules/company-settings/company-settings.service";
import documentSettingsServices from "@/modules/document-settings/document-settings.service";
import { migrateDataUrlAsset } from "@/modules/upload/upload.service";
import VdsTds from "@/modules/vds-tds/vds-tds.model";
import TaxDocumentCounter from "./tax-document-counter.model";
import { IGenerateTaxDocumentPayload } from "./tax-document.interface";
import TaxDocument from "./tax-document.model";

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

const createMushak66 = async (
  payload: IGenerateTaxDocumentPayload,
  userId: string,
  restrictToOwnRecords: boolean,
) => {
  const companySettings =
    await companySettingsServices.getOrCreateCompanySettings();
  const companySettingsObject = companySettings.toObject();
  const documentSettings = await documentSettingsServices.getDocumentSettings();

  if (
    !companySettingsObject.company?.legalName ||
    !companySettingsObject.tax?.bin ||
    !companySettingsObject.registeredAddress?.addressLine1
  ) {
    throw new ApiError(
      400,
      "Complete legal name, BIN and registered address in Company Settings before issuing Mushak 6.6",
    );
  }
  if (
    documentSettings.compliance.requireAuthorizedOfficer &&
    (!companySettingsObject.authorizedOfficer?.name ||
      !companySettingsObject.authorizedOfficer?.designation)
  ) {
    throw new ApiError(
      400,
      "Add the authorized VAT officer name and designation in Company Settings before issuing Mushak 6.6",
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
    ].map((field) => ({
      [field]: { $regex: effectiveFilters.searchTerm, $options: "i" },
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
      "supplierId vatCodeId supplierName supplierBinNumber supplierAddress vatServiceCode supplyType mushakNo mushakDate invoiceNo invoiceDate invoiceAmount vatRate taxRate vdsAmount tdsAmount netPayableAmount status createdBy",
    )
    .sort({ invoiceDate: 1, createdAt: 1 })
    .lean();

  if (!records.length) {
    throw new ApiError(
      404,
      selectionMode === "previous-month"
        ? "No VDS/TDS records were found for the previous calendar month"
        : "No VDS/TDS records match the selected filters",
    );
  }

  const issueDate = new Date();
  const fiscalYear = getFiscalYear(
    issueDate,
    documentSettings.fiscal.fiscalYearStartMonth,
    documentSettings.fiscal.timezone,
  );
  const counterKey = documentSettings.numbering.resetSequenceEachFiscalYear
    ? `mushak-6.6:${fiscalYear}`
    : "mushak-6.6:continuous";
  await TaxDocumentCounter.updateOne(
    { key: counterKey },
    {
      $setOnInsert: {
        sequence: Math.max(
          0,
          Number(documentSettings.numbering.mushak66NextSequence || 1) - 1,
        ),
      },
    },
    { upsert: true },
  );
  const counter = await TaxDocumentCounter.findOneAndUpdate(
    { key: counterKey },
    { $inc: { sequence: 1 } },
    { returnDocument: "after" },
  );
  if (!counter) throw new ApiError(500, "Failed to generate document number");
  const sequence = Number(counter.sequence);
  const documentNumber = [
    documentSettings.numbering.mushak66Prefix,
    fiscalYear,
    String(sequence).padStart(documentSettings.numbering.sequencePadding, "0"),
  ].join("/");

  const companySnapshot = {
    legalName: companySettingsObject.company.legalName,
    tradingName: companySettingsObject.company.tradingName,
    nameBangla: companySettingsObject.company.nameBangla,
    bin: companySettingsObject.tax.bin,
    tin: companySettingsObject.tax.tin,
    address: formatSettingsAddress(companySettingsObject.registeredAddress),
    registeredAddress: companySettingsObject.registeredAddress,
    nbrJurisdiction: companySettingsObject.nbrJurisdiction,
    authorizedOfficer: companySettingsObject.authorizedOfficer,
    governmentLogoUrl: documentSettings.assets.governmentLogoUrl,
    companyLogoUrl: documentSettings.assets.companyLogoUrl,
    signatureUrl: documentSettings.assets.signatureUrl,
    sealUrl: documentSettings.assets.sealUrl,
    footerNote: documentSettings.printing.footerNote,
    printSettings: documentSettings.printing,
  };

  const items = records.map((record) => ({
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
    invoiceAmount: record.invoiceAmount || 0,
    vatRate: record.vatRate || 0,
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

  return TaxDocument.create({
    documentType: "mushak-6.6",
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
};

const generateTaxDocument = async (
  payload: IGenerateTaxDocumentPayload,
  userId: string,
  restrictToOwnRecords: boolean,
) => {
  if (payload.documentType === "mushak-6.6") {
    return createMushak66(payload, userId, restrictToOwnRecords);
  }
  throw new ApiError(400, "Unsupported tax document type");
};

const getTaxDocumentById = async (
  id: string,
  userId: string,
  canReadAll: boolean,
) => {
  const query: Record<string, unknown> = { _id: id };
  if (!canReadAll) query.createdBy = userId;
  const result = await TaxDocument.findOne(query);
  if (!result) throw new ApiError(404, "Tax document not found");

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

  if (snapshotChanged) {
    result.companySnapshot = resolvedSnapshot;
    result.markModified("companySnapshot");
    await result.save();
  }

  return result.toObject();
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
      .select("-items -companySnapshot -sourceRecordIds")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("createdBy", "name email")
      .lean(),
    TaxDocument.countDocuments(query),
  ]);
  return { data, meta: { page, limit, total } };
};

const deleteTaxDocument = async (id: string) => {
  const document = await TaxDocument.findByIdAndDelete(id);
  if (!document) throw new ApiError(404, "Generated tax document not found");

  return document.toObject();
};

const getPublicTaxDocumentById = async (id: string) => {
  const document = (await getTaxDocumentById(id, "", true)) as Record<
    string,
    any
  >;
  if (document.status !== "issued" || document.documentType !== "mushak-6.6") {
    throw new ApiError(404, "Issued Mushak 6.6 document not found");
  }
  const snapshot = document.companySnapshot || {};

  return {
    _id: document._id,
    documentType: document.documentType,
    documentNumber: document.documentNumber,
    issueDate: document.issueDate,
    companySnapshot: {
      legalName: snapshot.legalName,
      tradingName: snapshot.tradingName,
      nameBangla: snapshot.nameBangla,
      bin: snapshot.bin,
      address: snapshot.address,
      authorizedOfficer: {
        name: snapshot.authorizedOfficer?.name,
        designation: snapshot.authorizedOfficer?.designation,
      },
      governmentLogoUrl: snapshot.governmentLogoUrl,
      logoUrl: snapshot.logoUrl,
      signatureUrl: snapshot.signatureUrl,
      sealUrl: snapshot.sealUrl,
      footerNote: snapshot.footerNote,
      printSettings: snapshot.printSettings,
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
    })),
    totals: document.totals,
    status: document.status,
    createdAt: document.createdAt,
  };
};

const taxDocumentServices = {
  generateTaxDocument,
  getTaxDocumentById,
  getPublicTaxDocumentById,
  getTaxDocuments,
  deleteTaxDocument,
};

export default taxDocumentServices;
