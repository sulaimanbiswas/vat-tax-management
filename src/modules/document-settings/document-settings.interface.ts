import { Document, Model, Types } from "mongoose";

export interface IDocumentSettings extends Document {
  singletonKey: "primary";
  fiscal: {
    fiscalYearStartMonth: number;
    timezone: string;
    currency: string;
    locale: string;
    decimalPlaces: number;
  };
  numbering: {
    mushak66Prefix: string;
    mushak66NextSequence: number;
    sequencePadding: number;
    resetSequenceEachFiscalYear: boolean;
  };
  assets: {
    governmentLogoUrl?: string;
    companyLogoUrl?: string;
    signatureUrl?: string;
    sealUrl?: string;
  };
  printing: {
    fontFamily: "Kalpurush";
    paperSize: "A4" | "Letter";
    orientation: "portrait" | "landscape";
    marginMm: number;
    showCopyLabel: boolean;
    footerNote?: string;
  };
  compliance: {
    certificateRetentionYears: number;
    requireBinForMushak66: boolean;
    requireAuthorizedOfficer: boolean;
  };
  notifications: {
    complianceEmail?: string;
    reminderDaysBeforeDue: number;
    emailOnDocumentIssue: boolean;
  };
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type DocumentSettingsModel = Model<
  IDocumentSettings,
  Record<string, unknown>
>;
