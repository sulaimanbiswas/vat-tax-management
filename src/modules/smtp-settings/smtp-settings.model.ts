import { model, models, Schema, type Model } from "mongoose";
import type { SmtpSettingsConfig } from "./smtp-settings.validation";

interface StoredSmtpSettings extends SmtpSettingsConfig {
  _id: string;
  encryptedPassword?: string;
  updatedBy: string;
  updatedAt: Date;
}

const smtpSettingsSchema = new Schema<StoredSmtpSettings>(
  {
    _id: String,
    enabled: { type: Boolean, required: true },
    host: String,
    port: { type: Number, required: true },
    secure: { type: Boolean, required: true },
    username: String,
    encryptedPassword: { type: String, select: false },
    fromName: String,
    fromAddress: String,
    updatedBy: { type: String, required: true },
  },
  { timestamps: true, versionKey: false },
);

export default (models.SmtpSettings as Model<StoredSmtpSettings>) ??
  model<StoredSmtpSettings>("SmtpSettings", smtpSettingsSchema);
