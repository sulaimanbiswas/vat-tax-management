import { model, Model, models, Query, Schema } from "mongoose";
import { IVdsTds, VdsTdsModel } from "./vds-tds.interface";

const VdsTdsSchema: Schema<IVdsTds> = new Schema(
  {
    challanLocked: { type: Boolean, default: false },
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    vatCodeId: {
      type: Schema.Types.ObjectId,
      ref: "VatCode",
      required: true,
    },
    supplierName: {
      type: String,
      required: true,
    },
    supplierBinNumber: {
      type: String,
    },
    supplierTinNumber: {
      type: String,
    },
    supplierAddress: {
      type: String,
    },
    vatServiceCode: {
      type: String,
    },
    supplyType: {
      type: String,
      enum: ["goods", "services"],
      required: true,
    },
    isMfgStd: {
      type: Boolean,
      default: false,
    },
    isIncludedInVat: {
      type: Boolean,
      default: false,
    },
    mushakNo: {
      type: String,
    },
    mushakDate: {
      type: Date,
    },
    invoiceNo: {
      type: String,
    },
    invoiceDate: {
      type: Date,
    },
    remark: { type: String, trim: true, maxlength: 1000 },
    invoiceAmount: {
      type: Number,
      default: 0,
    },
    vatRate: {
      type: Number,
      default: 0,
    },
    taxRate: {
      type: Number,
      default: 0,
    },
    vdsAmount: {
      type: Number,
      default: 0,
    },
    tdsAmount: {
      type: Number,
      default: 0,
    },
    netPayableAmount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["draft", "finalized", "cancelled"],
      default: "draft",
    },
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
    deletedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
    },
  },
);

VdsTdsSchema.index({ isDeleted: 1, status: 1 });

VdsTdsSchema.pre(/^find/, function (this: Query<IVdsTds, IVdsTds>) {
  if (this.getOptions().skipIsDeleted) {
    return;
  }
  this.find({ isDeleted: { $ne: true } });
});

const VdsTds =
  (models.VdsTds as Model<IVdsTds, VdsTdsModel>) ||
  model<IVdsTds, VdsTdsModel>("VdsTds", VdsTdsSchema);

if (!VdsTds.schema.path("challanLocked")) {
  VdsTds.schema.add({ challanLocked: { type: Boolean, default: false } });
  VdsTds.recompileSchema();
}
if (!VdsTds.schema.path("remark")) {
  VdsTds.schema.add({ remark: { type: String, trim: true, maxlength: 1000 } });
  VdsTds.recompileSchema();
}
export default VdsTds;
