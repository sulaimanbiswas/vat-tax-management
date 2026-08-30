import { model, models, Schema } from "mongoose";

const TaxDocumentCounterSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    sequence: { type: Number, required: true, default: 0 },
  },
  { timestamps: true, versionKey: false },
);

const TaxDocumentCounter =
  models.TaxDocumentCounter ||
  model("TaxDocumentCounter", TaxDocumentCounterSchema);

export default TaxDocumentCounter;
