import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";
import CompanySettings from "@/modules/company-settings/company-settings.model";
import { migrateDataUrlAsset } from "@/modules/upload/upload.service";
import DocumentSettings from "./document-settings.model";
import { DocumentSettingsPayload } from "./document-settings.validation";

type LegacyCompanySettings = {
  fiscal?: Partial<DocumentSettingsPayload["fiscal"]>;
  documents?: Partial<DocumentSettingsPayload["numbering"]> & {
    logoUrl?: string;
    signatureUrl?: string;
    sealUrl?: string;
    footerNote?: string;
  };
  compliance?: Partial<DocumentSettingsPayload["compliance"]>;
  notifications?: Partial<DocumentSettingsPayload["notifications"]>;
};

const normalizeDocumentAssets = async (
  assets: DocumentSettingsPayload["assets"],
) => ({
  governmentLogoUrl: await migrateDataUrlAsset(
    assets.governmentLogoUrl,
    "document-assets",
    "government-emblem",
  ),
  companyLogoUrl: await migrateDataUrlAsset(
    assets.companyLogoUrl,
    "document-assets",
    "company-logo",
  ),
  signatureUrl: await migrateDataUrlAsset(
    assets.signatureUrl,
    "document-assets",
    "authorized-signature",
  ),
  sealUrl: await migrateDataUrlAsset(
    assets.sealUrl,
    "document-assets",
    "official-seal",
  ),
});

const getDefaults = async (): Promise<DocumentSettingsPayload> => {
  const legacy = (await CompanySettings.collection.findOne(
    { singletonKey: "primary" },
    {
      projection: {
        fiscal: 1,
        documents: 1,
        compliance: 1,
        notifications: 1,
      },
    },
  )) as LegacyCompanySettings | null;
  return {
    fiscal: {
      fiscalYearStartMonth: legacy?.fiscal?.fiscalYearStartMonth || 7,
      timezone: legacy?.fiscal?.timezone || ENV.TIMEZONE || "Asia/Dhaka",
      currency: legacy?.fiscal?.currency || "BDT",
      locale: legacy?.fiscal?.locale || "bn-BD",
      decimalPlaces: legacy?.fiscal?.decimalPlaces ?? 2,
    },
    numbering: {
      mushak66Prefix: legacy?.documents?.mushak66Prefix || "M66",
      mushak66NextSequence: legacy?.documents?.mushak66NextSequence || 1,
      sequencePadding: legacy?.documents?.sequencePadding || 6,
      resetSequenceEachFiscalYear:
        legacy?.documents?.resetSequenceEachFiscalYear ?? true,
    },
    assets: {
      governmentLogoUrl:
        legacy?.documents?.logoUrl === "/images/bd-govt-logo.png"
          ? ""
          : legacy?.documents?.logoUrl || "",
      companyLogoUrl: "",
      signatureUrl: legacy?.documents?.signatureUrl || "",
      sealUrl: legacy?.documents?.sealUrl || "",
    },
    printing: {
      fontFamily: "Kalpurush",
      paperSize: "A4",
      orientation: "portrait",
      marginMm: 10,
      showCopyLabel: false,
      footerNote: legacy?.documents?.footerNote || "",
    },
    compliance: {
      certificateRetentionYears:
        legacy?.compliance?.certificateRetentionYears || 5,
      requireBinForMushak66: legacy?.compliance?.requireBinForMushak66 ?? true,
      requireAuthorizedOfficer:
        legacy?.compliance?.requireAuthorizedOfficer ?? true,
    },
    notifications: {
      complianceEmail: legacy?.notifications?.complianceEmail || "",
      reminderDaysBeforeDue: legacy?.notifications?.reminderDaysBeforeDue ?? 7,
      emailOnDocumentIssue:
        legacy?.notifications?.emailOnDocumentIssue ?? false,
    },
  };
};

const cleanupLegacyFields = async () => {
  await CompanySettings.collection.updateOne(
    { singletonKey: "primary" },
    {
      $unset: {
        fiscal: "",
        documents: "",
        compliance: "",
        notifications: "",
      },
    },
  );
};

const getDocumentSettings = async () => {
  const existing = await DocumentSettings.findOne({
    singletonKey: "primary",
  }).lean();
  if (existing) {
    const assets = await normalizeDocumentAssets(existing.assets);
    const assetsChanged = Object.keys(assets).some(
      (key) =>
        assets[key as keyof typeof assets] !==
        existing.assets[key as keyof typeof assets],
    );
    if (assetsChanged) {
      await DocumentSettings.updateOne(
        { _id: existing._id },
        { $set: { assets } },
      );
    }
    await cleanupLegacyFields();
    return assetsChanged ? { ...existing, assets } : existing;
  }

  const defaults = await getDefaults();
  defaults.assets = await normalizeDocumentAssets(defaults.assets);
  try {
    const migrated = await DocumentSettings.create({
      singletonKey: "primary",
      ...defaults,
    });
    await cleanupLegacyFields();
    return migrated.toObject();
  } catch {
    const concurrent = await DocumentSettings.findOne({
      singletonKey: "primary",
    }).lean();
    if (!concurrent) {
      throw new ApiError(400, "Failed to migrate document settings");
    }
    await cleanupLegacyFields();
    return concurrent;
  }
};

const updateDocumentSettings = async (
  payload: DocumentSettingsPayload,
  userId: string,
) => {
  payload.assets = await normalizeDocumentAssets(payload.assets);
  const result = await DocumentSettings.findOneAndUpdate(
    { singletonKey: "primary" },
    { ...payload, updatedBy: userId },
    { upsert: true, returnDocument: "after", runValidators: true },
  ).lean();
  if (!result) throw new ApiError(400, "Failed to save document settings");
  await cleanupLegacyFields();
  return result;
};

const documentSettingsServices = {
  getDocumentSettings,
  updateDocumentSettings,
};

export default documentSettingsServices;
