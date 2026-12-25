import z from "zod";
import {
  currencyCode,
  dateFormatPattern,
  timeZoneName,
} from "@/lib/localization-validation";

const optionalText = z.string().trim().max(5000).optional().or(z.literal(""));
const optionalEmail = z.string().email().optional().or(z.literal(""));
const optionalLink = z
  .string()
  .trim()
  .refine(
    (value) =>
      !value ||
      (value.startsWith("/") && !value.startsWith("//")) ||
      /^https?:\/\//i.test(value),
    "Use an absolute http(s) URL or a /public path",
  )
  .max(2000)
  .optional()
  .or(z.literal(""));
const optionalAsset = z
  .string()
  .trim()
  .refine(
    (value) =>
      !value ||
      value.startsWith("/") ||
      value.startsWith("data:image/") ||
      /^https?:\/\//i.test(value),
    "Use an absolute http(s) URL, a /public path, or upload an image",
  )
  .refine((value) => value.length <= 2_800_000, "Image must be under 2 MB")
  .optional()
  .or(z.literal(""));

export const siteSettingsSchema = z.object({
  general: z.object({
    siteName: z.string().trim().min(1).max(100),
    shortName: z.string().trim().min(1).max(30),
    tagline: optionalText,
    description: optionalText,
    siteUrl: optionalLink,
    adminEmail: optionalEmail,
    supportPhone: optionalText,
  }),
  branding: z.object({
    logoLight: optionalAsset,
    logoDark: optionalAsset,
    loginLogo: optionalAsset,
    favicon: optionalAsset,
    socialShareImage: optionalAsset,
  }),
  appearance: z.object({
    primaryColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Use a valid hex color"),
    primaryForegroundColor: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, "Use a valid hex color"),
    defaultTheme: z.enum(["light", "dark", "system"]),
    borderRadius: z.coerce.number().min(0).max(2),
  }),
  localization: z.object({
    defaultLanguage: z.enum(["en", "bn"]),
    timezone: timeZoneName,
    dateFormat: dateFormatPattern,
    currency: currencyCode,
  }),
  seo: z.object({
    metaTitle: optionalText,
    metaDescription: optionalText,
    metaKeywords: optionalText,
    allowSearchIndexing: z.boolean(),
  }),
  footer: z.object({
    copyrightText: optionalText,
    privacyPolicyUrl: optionalLink,
    termsUrl: optionalLink,
  }),
  social: z.object({
    facebookUrl: optionalLink,
    linkedinUrl: optionalLink,
    youtubeUrl: optionalLink,
  }),
});

export type SiteSettingsPayload = z.infer<typeof siteSettingsSchema>;

export const publicSiteSettings = ({
  general,
  branding,
  appearance,
  localization,
  seo,
  footer,
  social,
}: SiteSettingsPayload): SiteSettingsPayload => ({
  general: {
    siteName: general.siteName,
    shortName: general.shortName,
    tagline: general.tagline,
    description: general.description,
    siteUrl: general.siteUrl,
    supportPhone: general.supportPhone,
  },
  branding,
  appearance,
  localization,
  seo,
  footer,
  social,
});
