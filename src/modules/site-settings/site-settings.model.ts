import { model, models, Schema } from "mongoose";
import { ISiteSettings, SiteSettingsModel } from "./site-settings.interface";

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    singletonKey: {
      type: String,
      enum: ["primary"],
      default: "primary",
      unique: true,
      immutable: true,
    },
    general: {
      siteName: { type: String, required: true, trim: true },
      shortName: { type: String, required: true, trim: true },
      tagline: String,
      description: String,
      siteUrl: String,
      adminEmail: String,
      supportPhone: String,
    },
    branding: {
      logoLight: String,
      logoDark: String,
      loginLogo: String,
      favicon: String,
      socialShareImage: String,
    },
    appearance: {
      primaryColor: { type: String, default: "#4f46e5" },
      primaryForegroundColor: { type: String, default: "#ffffff" },
      defaultTheme: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "system",
      },
      borderRadius: { type: Number, min: 0, max: 2, default: 0.625 },
    },
    localization: {
      defaultLanguage: { type: String, enum: ["en", "bn"], default: "en" },
      timezone: { type: String, default: "Asia/Dhaka" },
      dateFormat: { type: String, default: "dd MMM yyyy" },
      currency: { type: String, default: "BDT" },
    },
    seo: {
      metaTitle: String,
      metaDescription: String,
      metaKeywords: String,
      allowSearchIndexing: { type: Boolean, default: false },
    },
    footer: {
      copyrightText: String,
      privacyPolicyUrl: String,
      termsUrl: String,
    },
    social: {
      facebookUrl: String,
      linkedinUrl: String,
      youtubeUrl: String,
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, versionKey: false },
);

const SiteSettings =
  (models.SiteSettings as SiteSettingsModel) ||
  model<ISiteSettings, SiteSettingsModel>("SiteSettings", SiteSettingsSchema);

export default SiteSettings;
