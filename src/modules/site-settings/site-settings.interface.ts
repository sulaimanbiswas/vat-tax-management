import { Document, Model, Types } from "mongoose";

export interface ISiteSettings extends Document {
  singletonKey: "primary";
  general: {
    siteName: string;
    shortName: string;
    tagline?: string;
    description?: string;
    siteUrl?: string;
    adminEmail?: string;
    supportPhone?: string;
  };
  branding: {
    logoLight?: string;
    logoDark?: string;
    loginLogo?: string;
    favicon?: string;
    socialShareImage?: string;
  };
  appearance: {
    primaryColor: string;
    primaryForegroundColor: string;
    defaultTheme: "light" | "dark" | "system";
    borderRadius: number;
  };
  localization: {
    defaultLanguage: "en" | "bn";
    timezone: string;
    dateFormat: string;
    currency: string;
  };
  seo: {
    metaTitle?: string;
    metaDescription?: string;
    metaKeywords?: string;
    allowSearchIndexing: boolean;
  };
  footer: {
    copyrightText?: string;
    privacyPolicyUrl?: string;
    termsUrl?: string;
  };
  social: {
    facebookUrl?: string;
    linkedinUrl?: string;
    youtubeUrl?: string;
  };
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type SiteSettingsModel = Model<ISiteSettings, Record<string, unknown>>;
