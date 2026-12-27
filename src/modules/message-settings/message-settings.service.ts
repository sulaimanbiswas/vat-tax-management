import { model, models, Schema, type Model } from "mongoose";
import {
  defaultMushakEmailTemplate,
  type MushakEmailTemplate,
} from "./mushak-email-template";

interface StoredMessageSettings extends MushakEmailTemplate {
  _id: string;
}

const schema = new Schema<StoredMessageSettings>(
  {
    _id: String,
    subject: { type: String, required: true },
    body: { type: String, required: true },
    bodyFormat: { type: String, enum: ["plain", "markdown"] },
  },
  { timestamps: true, versionKey: false },
);
const MessageSettings =
  (models.MessageSettings as Model<StoredMessageSettings>) ??
  model<StoredMessageSettings>("MessageSettings", schema);
const mushakTemplateId = "mushak-6.6";

export async function getMushakEmailTemplate(): Promise<MushakEmailTemplate> {
  const saved = await MessageSettings.findById(mushakTemplateId).lean();
  return saved
    ? {
        subject: saved.subject,
        body: saved.body,
        bodyFormat: saved.bodyFormat ?? "plain",
      }
    : defaultMushakEmailTemplate;
}

export async function saveMushakEmailTemplate(template: MushakEmailTemplate) {
  const settings = { ...template, bodyFormat: template.bodyFormat ?? "plain" };
  await MessageSettings.updateOne(
    { _id: mushakTemplateId },
    { $set: settings },
    { upsert: true, runValidators: true },
  );
  return settings;
}
