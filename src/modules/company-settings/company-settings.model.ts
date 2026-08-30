import { model, models, Schema } from "mongoose";
import {
  CompanySettingsModel,
  ICompanySettings,
} from "./company-settings.interface";

const AddressSchema = new Schema(
  {
    addressLine1: { type: String, default: "" },
    addressLine2: String,
    area: String,
    city: String,
    district: String,
    division: String,
    postalCode: String,
    country: { type: String, default: "Bangladesh" },
  },
  { _id: false },
);

const CompanySettingsSchema = new Schema<ICompanySettings>(
  {
    singletonKey: {
      type: String,
      enum: ["primary"],
      default: "primary",
      unique: true,
      immutable: true,
    },
    company: {
      legalName: { type: String, required: true, trim: true },
      tradingName: String,
      nameBangla: String,
      organizationType: String,
      businessNature: String,
      incorporationNo: String,
      incorporationDate: Date,
      tradeLicenseNo: String,
      tradeLicenseExpiry: Date,
      website: String,
      email: String,
      phone: String,
    },
    tax: {
      bin: { type: String, required: true, trim: true },
      tin: String,
      vatRegistrationDate: Date,
      vatRegistrationType: {
        type: String,
        enum: ["central", "branch", "turnover"],
      },
      customsBondLicenseNo: String,
      economicActivityCode: String,
      taxCircle: String,
      taxZone: String,
    },
    registeredAddress: { type: AddressSchema, default: () => ({}) },
    businessAddress: { type: AddressSchema, default: () => ({}) },
    nbrJurisdiction: {
      commissionerate: String,
      division: String,
      circle: String,
    },
    authorizedOfficer: {
      name: String,
      designation: String,
      mobile: String,
      email: String,
    },
    bank: {
      bankName: String,
      branchName: String,
      accountName: String,
      accountNumber: String,
      routingNumber: String,
      swiftCode: String,
    },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true, versionKey: false },
);

const CompanySettings =
  (models.CompanySettings as CompanySettingsModel) ||
  model<ICompanySettings, CompanySettingsModel>(
    "CompanySettings",
    CompanySettingsSchema,
  );

export default CompanySettings;
