import { model, Model, models, Query, Schema } from "mongoose";
import { IVatCode, VatServiceModel } from "./vat-code.interface";

const VatCodeSchema: Schema<IVatCode> = new Schema(
  {
    serviceCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    serviceName: {
      type: String,
      required: true,
      trim: true,
    },
    section: { type: String, trim: true, maxlength: 100 },
    description: {
      type: String,
      trim: true,
    },
    vatRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    sdRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
      index: true,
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

VatCodeSchema.index({ serviceCode: 1, serviceName: 1 }, { unique: true });
VatCodeSchema.index({ isDeleted: 1, status: 1 });

VatCodeSchema.pre(/^find/, function (this: Query<IVatCode, IVatCode>) {
  if (this.getOptions().skipIsDeleted) {
    return;
  }
  this.find({ isDeleted: { $ne: true } });
});

const VatCode =
  (models.VatCode as Model<IVatCode, VatServiceModel>) ||
  model<IVatCode, VatServiceModel>("VatCode", VatCodeSchema);

// Extend the cached development model so strict mode keeps the new field.
if (!VatCode.schema.path("section")) {
  VatCode.schema.add({ section: { type: String, trim: true, maxlength: 100 } });
  VatCode.recompileSchema();
}

export default VatCode;
