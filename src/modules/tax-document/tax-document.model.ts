import { model, models, Schema } from "mongoose";
import { ITaxDocument, TaxDocumentModel } from "./tax-document.interface";

const TaxDocumentSchema = new Schema<ITaxDocument>(
  {
    documentType: { type: String, required: true, index: true },
    batchId: String,
    supplierRecipient: Schema.Types.Mixed,
    supplierDelivery: Schema.Types.Mixed,
    documentNumber: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    sequence: { type: Number, required: true },
    fiscalYear: { type: String, required: true, index: true },
    issueDate: { type: Date, required: true, index: true },
    periodStart: Date,
    periodEnd: Date,
    selectionMode: {
      type: String,
      enum: ["previous-month", "filtered"],
      required: true,
    },
    filters: { type: Schema.Types.Mixed, default: {} },
    issuerSnapshot: Schema.Types.Mixed,
    challanSnapshots: { type: [Schema.Types.Mixed] as any, default: undefined },
    tdsDetails: Schema.Types.Mixed,
    tdsRecipients: { type: [Schema.Types.Mixed] as any, default: undefined },
    companySnapshot: { type: Schema.Types.Mixed, required: true },
    items: { type: [Schema.Types.Mixed] as any, required: true },
    sourceRecordIds: [{ type: Schema.Types.ObjectId, ref: "VdsTds" }],
    totals: {
      recordCount: { type: Number, required: true },
      invoiceAmount: { type: Number, default: 0 },
      vatAmount: { type: Number, default: 0 },
      vdsAmount: { type: Number, default: 0 },
      tdsAmount: { type: Number, default: 0 },
      netPayableAmount: { type: Number, default: 0 },
    },
    status: {
      type: String,
      enum: ["issued", "voided"],
      default: "issued",
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    voidedBy: { type: Schema.Types.ObjectId, ref: "User" },
    voidedAt: Date,
    shareTokenDigest: { type: String, select: false },
    shareExpiresAt: Date,
  },
  { timestamps: true, versionKey: false },
);

TaxDocumentSchema.index({ documentType: 1, fiscalYear: 1, sequence: 1 });
TaxDocumentSchema.index(
  { batchId: 1, createdBy: 1 },
  { partialFilterExpression: { batchId: { $exists: true } } },
);

const TaxDocument =
  (models.TaxDocument as TaxDocumentModel) ||
  model<ITaxDocument, TaxDocumentModel>("TaxDocument", TaxDocumentSchema);

// Next.js can retain a compiled Mongoose model across module reloads. Register
// additive snapshot fields on that model too, or strict mode silently drops them.
if (
  !TaxDocument.schema.path("challanSnapshots") ||
  !TaxDocument.schema.path("issuerSnapshot") ||
  !TaxDocument.schema.path("tdsRecipients") ||
  !TaxDocument.schema.path("tdsDetails")
) {
  TaxDocument.schema.add({
    issuerSnapshot: Schema.Types.Mixed,
    challanSnapshots: { type: [Schema.Types.Mixed], default: undefined },
    tdsDetails: Schema.Types.Mixed,
    tdsRecipients: { type: [Schema.Types.Mixed], default: undefined },
  });
  TaxDocument.recompileSchema();
}

if (!TaxDocument.schema.path("batchId")) {
  TaxDocument.schema.add({
    batchId: String,
    supplierRecipient: Schema.Types.Mixed,
    supplierDelivery: Schema.Types.Mixed,
  });
  TaxDocument.recompileSchema();
}

export default TaxDocument;
