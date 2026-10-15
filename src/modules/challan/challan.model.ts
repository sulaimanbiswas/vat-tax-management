import { Schema, model, models, type Model, type Types } from "mongoose";

export interface IChallan {
  revision: number;
  updatedBy?: Types.ObjectId;
  _id: Types.ObjectId;
  taxType: "tds" | "vds";
  number: string;
  date: string;
  bank: string;
  branch: string;
  economicCode: string;
  paymentMethod: string;
  paymentReference: string;
  totalAmount: number;
  remarks: string;
  records: Array<{
    sourceRecordId: Types.ObjectId;
    supplierName: string;
    invoiceNo: string;
    amount: number;
    deductionDate: string;
  }>;
  createdBy: Types.ObjectId;
  createdAt: Date;
}
const schema = new Schema<IChallan>(
  {
    revision: { type: Number, default: 0 },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    taxType: { type: String, enum: ["tds", "vds"], required: true },
    number: { type: String, required: true },
    date: { type: String, required: true },
    bank: { type: String, required: true },
    branch: String,
    economicCode: String,
    paymentMethod: { type: String, required: true, default: "a-challan" },
    paymentReference: String,
    totalAmount: { type: Number, required: true, min: 0.01 },
    remarks: String,
    records: [
      {
        _id: false,
        sourceRecordId: {
          type: Schema.Types.ObjectId,
          ref: "VdsTds",
          required: true,
        },
        supplierName: String,
        invoiceNo: String,
        amount: { type: Number, required: true, min: 0.01 },
        deductionDate: { type: String, required: true },
      },
    ],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true, versionKey: false },
);
// Each assessment's full TDS/VDS amount can be deposited only once per tax type.
schema.index({ taxType: 1, "records.sourceRecordId": 1 }, { unique: true });
schema.index({ taxType: 1, number: 1, date: 1, bank: 1 }, { unique: true });
const Challan =
  (models.Challan as Model<IChallan>) || model<IChallan>("Challan", schema);
if (!Challan.schema.path("revision")) {
  Challan.schema.add({
    revision: { type: Number, default: 0 },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  });
  Challan.recompileSchema();
}
export default Challan;
