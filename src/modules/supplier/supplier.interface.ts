import { Model, Types, Document } from "mongoose";

export interface IAddress {
  addressLine1: string;
  addressLine2?: string;
  cityOrUpazila: string;
  stateOrDistrict: string;
  postalCode?: string;
  country: string;
}

export interface IContactPerson {
  name?: string;
  designation?: string;
  phone?: string;
  email?: string;
  isPrimary?: boolean;
}

export interface IBankDetails {
  bankName?: string;
  branchName?: string;
  accountName?: string;
  accountNumber?: string;
  routingNumber?: string;
  swiftCode?: string;
}

export interface ISupplierPsr {
  psrSubmitted?: boolean;
  psrFinancialYear?: string;
}

export interface IPsrResetResult {
  financialYear: string;
  updatedCount: number;
}

export interface IPsrResetBatch {
  batchId: string;
  resetAt: Date;
  expiresAt: Date;
  financialYear: string;
  supplierCount: number;
}

export interface ISupplier extends Document, ISupplierPsr {
  psrReset?: Omit<IPsrResetBatch, "supplierCount">;
  companyName: string;
  displayName?: string;
  website?: string;

  primaryPhone: string;
  primaryEmail?: string;
  address: {
    billing: IAddress;
    headOffice?: IAddress;
  };

  contactPersons: IContactPerson[];

  binNumber?: string;
  tinNumber?: string;
  tradeLicenseNo?: string;
  nidNumber?: string;
  contractStartDate?: Date;

  supplierType: "individual" | "company";
  supplierCategory: "local" | "foreign";
  supplyType: "goods" | "services" | "both";
  industrySector?: string;

  bankDetails?: IBankDetails;
  paymentTerms?: string;
  currency?: string;
  creditLimit?: number;
  defaultVatRate?: number;
  defaultTaxRate?: number;

  documents?: {
    title: string;
    fileUrl: string;
    expiryDate?: Date;
  }[];

  status: "active" | "inactive" | "suspended" | "blacklisted";
  notes?: string;

  isDeleted?: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

// Model Type
export type SupplierModel = Model<ISupplier, Record<string, unknown>>;

export interface ICreateSupplierPayload extends ISupplierPsr {
  companyName: string;
  displayName?: string;
  website?: string;

  primaryPhone: string;
  primaryEmail?: string;
  address: {
    billing: IAddress;
    headOffice?: IAddress;
  };

  contactPersons: IContactPerson[];

  binNumber?: string;
  tinNumber?: string;
  tradeLicenseNo?: string;
  nidNumber?: string;
  contractStartDate?: Date;

  supplierType: "individual" | "company";
  supplierCategory: "local" | "foreign";
  supplyType: "goods" | "services" | "both";
  industrySector?: string;

  bankDetails?: IBankDetails;
  paymentTerms?: string;
  currency?: string;
  creditLimit?: number;
  defaultVatRate?: number;
  defaultTaxRate?: number;

  documents?: {
    title: string;
    fileUrl: string;
    expiryDate?: Date;
  }[];

  status: "active" | "inactive" | "suspended" | "blacklisted";
  notes?: string;

  CreatedBy?: Types.ObjectId;
}

export interface IEditSupplierPayload extends ISupplierPsr {
  companyName?: string;
  displayName?: string;
  website?: string;

  primaryPhone?: string;
  primaryEmail?: string;

  address?: {
    billing?: Partial<IAddress>;
    headOffice?: Partial<IAddress>;
  };

  contactPersons?: Partial<IContactPerson>[];

  binNumber?: string;
  tinNumber?: string;
  tradeLicenseNo?: string;
  nidNumber?: string;
  contractStartDate?: Date;

  supplierType?: "individual" | "company";
  supplierCategory?: "local" | "foreign";
  supplyType?: "goods" | "services" | "both";
  industrySector?: string;

  bankDetails?: Partial<IBankDetails>;

  paymentTerms?: string;
  currency?: string;
  creditLimit?: number;
  defaultVatRate?: number;
  defaultTaxRate?: number;

  documents?: Partial<{
    title: string;
    fileUrl: string;
    expiryDate?: Date;
  }>[];

  status?: "active" | "inactive" | "suspended" | "blacklisted";
  notes?: string;

  updatedBy?: Types.ObjectId;
}

export interface ISupplierFilters {
  searchTerm?: string;
  status?: "active" | "inactive" | "suspended" | "blacklisted";
  supplierType?: "individual" | "company";
  supplierCategory?: "local" | "foreign";
  supplyType?: "goods" | "services" | "both";
  industrySector?: string;
}
