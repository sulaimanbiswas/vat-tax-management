import { paperSizeNames } from "@/lib/paper-sizes";
import { model, models, Schema } from "mongoose";
import {
  DocumentSettingsModel,
  IDocumentSettings,
} from "./document-settings.interface";

const CustomPaperSizeSchema = new Schema(
  {
    id: { type: String, required: true },
    name: { type: String, required: true },
    widthMm: { type: Number, required: true },
    heightMm: { type: Number, required: true },
    margins: { top: Number, right: Number, bottom: Number, left: Number },
  },
  { _id: false },
);

const DocumentSettingsSchema = new Schema<IDocumentSettings>(
  {
    singletonKey: {
      type: String,
      enum: ["primary"],
      default: "primary",
      unique: true,
      immutable: true,
    },
    fiscal: {
      fiscalYearStartMonth: { type: Number, min: 1, max: 12, default: 7 },
      timezone: { type: String, default: "Asia/Dhaka" },
      currency: { type: String, default: "BDT" },
      locale: { type: String, default: "bn-BD" },
      decimalPlaces: { type: Number, min: 0, max: 4, default: 2 },
    },
    numbering: {
      mushak66Prefix: { type: String, default: "M66" },
      mushak66NextSequence: { type: Number, min: 1, default: 1 },
      sequencePadding: { type: Number, min: 3, max: 10, default: 6 },
      resetSequenceEachFiscalYear: { type: Boolean, default: true },
    },
    assets: {
      governmentLogoUrl: String,
      companyLogoUrl: String,
      signatureUrl: String,
      sealUrl: String,
    },
    printing: {
      fontFamily: { type: String, enum: ["Kalpurush"], default: "Kalpurush" },
      paperSize: { type: String, enum: paperSizeNames, default: "A4" },
      orientation: {
        type: String,
        enum: ["portrait", "landscape"],
        default: "portrait",
      },
      marginMm: { type: Number, min: 0, max: 30, default: 10 },
      customPaperSizeId: String,
      customPaperSizes: { type: [CustomPaperSizeSchema], default: [] },
      showCopyLabel: { type: Boolean, default: false },
      footerNote: String,
    },
    compliance: {
      certificateRetentionYears: { type: Number, min: 1, max: 20, default: 5 },
      requireBinForMushak66: { type: Boolean, default: true },
      requireAuthorizedOfficer: { type: Boolean, default: true },
    },
    notifications: {
      complianceEmail: String,
      reminderDaysBeforeDue: { type: Number, min: 0, max: 90, default: 7 },
      emailOnDocumentIssue: { type: Boolean, default: false },
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, versionKey: false },
);

const DocumentSettings =
  (models.DocumentSettings as DocumentSettingsModel) ||
  model<IDocumentSettings, DocumentSettingsModel>(
    "DocumentSettings",
    DocumentSettingsSchema,
  );

export default DocumentSettings;
