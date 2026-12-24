import z from "zod";
import {
  currencyCode,
  localeCode,
  timeZoneName,
} from "@/lib/localization-validation";
import { localDocumentAssetPath } from "../upload/upload.constants";

const optionalText = z.string().trim().max(5000).optional().or(z.literal(""));
const optionalEmail = z.string().email().optional().or(z.literal(""));
const optionalAsset = z
  .string()
  .trim()
  .refine(
    (value) =>
      !value ||
      localDocumentAssetPath.test(value) ||
      value.startsWith("data:image/"),
    "Upload an image or enter the path to a local PNG, JPEG, WebP or ICO image",
  )
  .refine((value) => value.length <= 2_800_000, "Image must be under 2 MB")
  .optional()
  .or(z.literal(""));

export const documentSettingsSchema = z.object({
  fiscal: z.object({
    fiscalYearStartMonth: z.coerce.number().int().min(1).max(12),
    timezone: timeZoneName,
    currency: currencyCode,
    locale: z.string().trim().min(2),
    decimalPlaces: z.coerce.number().int().min(0).max(4),
  }),
  numbering: z.object({
    mushak66Prefix: z.string().trim().min(1).max(20),
    mushak66NextSequence: z.coerce.number().int().min(1),
    sequencePadding: z.coerce.number().int().min(3).max(10),
    resetSequenceEachFiscalYear: z.boolean(),
  }),
  assets: z.object({
    governmentLogoUrl: optionalAsset,
    companyLogoUrl: optionalAsset,
    signatureUrl: optionalAsset,
    sealUrl: optionalAsset,
  }),
  printing: z.object({
    fontFamily: z.literal("Kalpurush"),
    paperSize: z.enum(["A4", "Letter"]),
    orientation: z.enum(["portrait", "landscape"]),
    marginMm: z.coerce.number().min(0).max(30),
    showCopyLabel: z.boolean(),
    footerNote: optionalText,
  }),
  compliance: z.object({
    certificateRetentionYears: z.coerce.number().int().min(1).max(20),
    requireBinForMushak66: z.boolean(),
    requireAuthorizedOfficer: z.boolean(),
  }),
  notifications: z.object({
    complianceEmail: optionalEmail,
    reminderDaysBeforeDue: z.coerce.number().int().min(0).max(90),
    emailOnDocumentIssue: z.boolean(),
  }),
});

export type DocumentSettingsPayload = z.infer<typeof documentSettingsSchema>;
