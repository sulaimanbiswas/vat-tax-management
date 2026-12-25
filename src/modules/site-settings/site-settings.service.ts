import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";
import { migrateDataUrlAsset } from "@/modules/upload/upload.service";
import SiteSettings from "./site-settings.model";
import { SiteSettingsPayload } from "./site-settings.validation";

export const getDefaultSiteSettings = (): SiteSettingsPayload => ({
  general: {
    siteName: ENV.APP_NAME || "VDS TDS Management",
    shortName: "VDS TDS",
    tagline: "Bangladesh VAT & Tax Management",
    description: "Professional VAT, VDS and TDS management system.",
    siteUrl: "",
    adminEmail: "",
    supportPhone: "",
  },
  branding: {
    logoLight: "",
    logoDark: "",
    loginLogo: "",
    favicon: "",
    socialShareImage: "",
  },
  appearance: {
    primaryColor: "#4f46e5",
    primaryForegroundColor: "#ffffff",
    defaultTheme: "system",
    borderRadius: 0.625,
  },
  localization: {
    defaultLanguage: "en",
    timezone: ENV.TIMEZONE || "Asia/Dhaka",
    dateFormat: "dd MMM yyyy",
    currency: "BDT",
  },
  seo: {
    metaTitle: "VDS TDS Management",
    metaDescription: "Professional VAT, VDS and TDS management system.",
    metaKeywords: "VAT, VDS, TDS, Mushak, Bangladesh",
    allowSearchIndexing: false,
  },
  footer: {
    copyrightText: "",
    privacyPolicyUrl: "",
    termsUrl: "",
  },
  social: { facebookUrl: "", linkedinUrl: "", youtubeUrl: "" },
});

const normalizeSiteAssets = async (
  branding: SiteSettingsPayload["branding"],
) => ({
  logoLight: await migrateDataUrlAsset(
    branding.logoLight,
    "site-assets",
    "logo-light",
  ),
  logoDark: await migrateDataUrlAsset(
    branding.logoDark,
    "site-assets",
    "logo-dark",
  ),
  loginLogo: await migrateDataUrlAsset(
    branding.loginLogo,
    "site-assets",
    "login-logo",
  ),
  favicon: await migrateDataUrlAsset(
    branding.favicon,
    "site-assets",
    "favicon",
  ),
  socialShareImage: await migrateDataUrlAsset(
    branding.socialShareImage,
    "site-assets",
    "social-share-image",
  ),
});

const getSiteSettings = async (): Promise<SiteSettingsPayload> => {
  const settings = await SiteSettings.findOne({
    singletonKey: "primary",
  });
  const defaults = getDefaultSiteSettings();
  if (!settings) return defaults;
  const saved = settings.toObject({ minimize: false });
  const branding = await normalizeSiteAssets(saved.branding);
  const assetsChanged = Object.keys(branding).some(
    (key) =>
      branding[key as keyof typeof branding] !==
      saved.branding[key as keyof typeof branding],
  );
  if (assetsChanged) {
    const updated = await SiteSettings.updateOne(
      { _id: saved._id, updatedAt: saved.updatedAt },
      { $set: { branding } },
    );
    if (!updated.matchedCount) return getSiteSettings();
  }
  return {
    general: { ...defaults.general, ...saved.general },
    branding,
    appearance: saved.appearance,
    localization: saved.localization,
    seo: saved.seo,
    footer: saved.footer,
    social: saved.social,
  };
};

const updateSiteSettings = async (
  payload: SiteSettingsPayload,
  userId: string,
) => {
  const branding = await normalizeSiteAssets(payload.branding);
  const result = await SiteSettings.findOneAndUpdate(
    { singletonKey: "primary" },
    { ...payload, branding, updatedBy: userId },
    { upsert: true, returnDocument: "after", runValidators: true },
  ).lean();
  if (!result) throw new ApiError(400, "Failed to save site settings");
  return result;
};

const siteSettingsServices = { getSiteSettings, updateSiteSettings };
export default siteSettingsServices;
