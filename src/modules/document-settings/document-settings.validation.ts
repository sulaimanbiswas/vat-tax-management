import z from "zod";
import {
  customPaperDimensions,
  fitsPaper,
  maxPaperMargin,
  orientPaper,
  paperSizeNames,
} from "@/lib/paper-sizes";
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

const margin = z.coerce.number().min(0).max(maxPaperMargin);
const customPaperSchema = z
  .object({
    id: z.uuid(),
    name: z.string().trim().min(1, "Enter a name for this paper size").max(60),
    widthMm: z.coerce.number().min(70).max(600),
    heightMm: z.coerce.number().min(70).max(600),
    margins: z.object({
      top: margin,
      right: margin,
      bottom: margin,
      left: margin,
    }),
  })
  .refine((size) => fitsPaper(customPaperDimensions(size), size.margins), {
    path: ["margins"],
    message: "Leave at least 35 mm of printable width and height",
  });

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
  printing: z
    .object({
      fontFamily: z.literal("Kalpurush"),
      paperSize: z.enum(paperSizeNames),
      customPaperSizeId: z.uuid().optional(),
      customPaperSizes: z.array(customPaperSchema).max(20).optional(),
      orientation: z.enum(["portrait", "landscape"]),
      marginMm: z.coerce.number().min(0).max(30),
      showCopyLabel: z.boolean(),
      footerNote: optionalText,
    })
    .superRefine((printing, context) => {
      const sizes = printing.customPaperSizes || [];
      const ids = new Set(sizes.map(({ id }) => id));
      const names = new Set(sizes.map(({ name }) => name.toLowerCase()));
      if (ids.size !== sizes.length || names.size !== sizes.length) {
        context.addIssue({
          code: "custom",
          path: ["customPaperSizes"],
          message: "Custom paper sizes must have unique names",
        });
      }
      if (!printing.customPaperSizeId) return;
      const custom = sizes.find(({ id }) => id === printing.customPaperSizeId);
      if (
        !custom ||
        !fitsPaper(
          orientPaper(customPaperDimensions(custom), printing.orientation),
          custom.margins,
        )
      ) {
        context.addIssue({
          code: "custom",
          path: ["customPaperSizeId"],
          message: "Select a valid default paper size for this orientation",
        });
      }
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
