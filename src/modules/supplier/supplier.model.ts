import { model, Model, models, Query, Schema } from "mongoose";
import { ISupplier, SupplierModel } from "./supplier.interface";
import { isPsrFinancialYear } from "./supplier-psr";

const AddressSchema = new Schema(
  {
    addressLine1: { type: String, required: true },
    addressLine2: { type: String },
    cityOrUpazila: { type: String, required: true },
    stateOrDistrict: { type: String, required: true },
    postalCode: { type: String },
    country: { type: String, required: true },
  },
  { _id: false },
);

const ContactPersonSchema = new Schema(
  {
    name: { type: String },
    designation: { type: String },
    phone: { type: String },
    email: { type: String },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false },
);

const BankDetailsSchema = new Schema(
  {
    bankName: { type: String },
    branchName: { type: String },
    accountName: { type: String },
    accountNumber: { type: String },
    routingNumber: { type: String },
    swiftCode: { type: String },
  },
  { _id: false },
);

const psrResetField = {
  type: new Schema(
    {
      batchId: { type: String, required: true },
      resetAt: { type: Date, required: true },
      expiresAt: { type: Date, required: true },
      financialYear: { type: String, required: true },
    },
    { _id: false },
  ),
  select: false,
};

const SupplierSchema: Schema<ISupplier> = new Schema(
  {
    companyName: {
      type: String,
      required: true,
      index: true,
    },
    displayName: { type: String },
    website: { type: String },

    primaryPhone: {
      type: String,
      required: true,
      index: true,
    },
    primaryEmail: { type: String },

    address: {
      billing: { type: AddressSchema, required: true },
      headOffice: { type: AddressSchema },
    },

    contactPersons: [ContactPersonSchema],

    binNumber: { type: String },
    tinNumber: { type: String },
    tradeLicenseNo: { type: String },
    psrSubmitted: { type: Boolean, default: false },
    psrFinancialYear: { type: String, validate: isPsrFinancialYear },
    psrReset: psrResetField,
    nidNumber: { type: String },
    contractStartDate: { type: Date },

    supplierType: {
      type: String,
      enum: ["individual", "company"],
      required: true,
      index: true,
    },
    supplierCategory: {
      type: String,
      enum: ["local", "foreign"],
      required: true,
    },
    supplyType: {
      type: String,
      enum: ["goods", "services", "both"],
      required: true,
    },
    industrySector: { type: String },

    bankDetails: { type: BankDetailsSchema },
    paymentTerms: { type: String },
    currency: { type: String, default: "BDT" },
    creditLimit: { type: Number, default: 0 },
    defaultVatRate: { type: Number, default: 0 },
    defaultTaxRate: { type: Number, default: 0 },

    documents: [
      {
        title: { type: String },
        fileUrl: { type: String },
        expiryDate: { type: Date },
      },
    ],

    status: {
      type: String,
      enum: ["active", "inactive", "suspended", "blacklisted"],
      default: "active",
      index: true,
    },
    notes: { type: String },

    // Administrative Fields
    isDeleted: {
      type: Boolean,
      default: false,
      select: false,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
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

SupplierSchema.index({ isDeleted: 1, status: 1 });
SupplierSchema.index({ isDeleted: 1, supplierCategory: 1 });
SupplierSchema.index(
  { "psrReset.expiresAt": 1, "psrReset.batchId": 1 },
  { sparse: true },
);

SupplierSchema.index({
  companyName: "text",
  primaryPhone: "text",
  primaryEmail: "text",
});

SupplierSchema.pre(/^find/, function (this: Query<ISupplier, ISupplier>) {
  if (this.getOptions().skipIsDeleted) {
    return;
  }
  this.find({ isDeleted: { $ne: true } });
});

const Supplier =
  (models.Supplier as Model<ISupplier, SupplierModel>) ||
  model<ISupplier, SupplierModel>("Supplier", SupplierSchema);

if (!Supplier.schema.path("psrReset")) {
  Supplier.schema.add({ psrReset: psrResetField });
  Supplier.recompileSchema();
}

export default Supplier;
