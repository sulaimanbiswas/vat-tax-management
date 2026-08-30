import { Document, Model, Types } from "mongoose";

export interface ICompanySettings extends Document {
  singletonKey: "primary";
  company: {
    legalName: string;
    tradingName?: string;
    nameBangla?: string;
    organizationType?: string;
    businessNature?: string;
    incorporationNo?: string;
    incorporationDate?: Date;
    tradeLicenseNo?: string;
    tradeLicenseExpiry?: Date;
    website?: string;
    email?: string;
    phone?: string;
  };
  tax: {
    bin: string;
    tin?: string;
    vatRegistrationDate?: Date;
    vatRegistrationType?: "central" | "branch" | "turnover";
    customsBondLicenseNo?: string;
    economicActivityCode?: string;
    taxCircle?: string;
    taxZone?: string;
  };
  registeredAddress: ISettingsAddress;
  businessAddress: ISettingsAddress;
  nbrJurisdiction: {
    commissionerate?: string;
    division?: string;
    circle?: string;
  };
  authorizedOfficer: {
    name?: string;
    designation?: string;
    mobile?: string;
    email?: string;
  };
  bank: {
    bankName?: string;
    branchName?: string;
    accountName?: string;
    accountNumber?: string;
    routingNumber?: string;
    swiftCode?: string;
  };
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export interface ISettingsAddress {
  addressLine1: string;
  addressLine2?: string;
  area?: string;
  city?: string;
  district?: string;
  division?: string;
  postalCode?: string;
  country: string;
}

export type CompanySettingsModel = Model<
  ICompanySettings,
  Record<string, unknown>
>;
