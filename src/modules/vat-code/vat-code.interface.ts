import { Model, Types } from "mongoose";

export interface IVatCode extends Document {
  serviceCode: string;
  serviceName: string;
  section?: string;
  description?: string;
  vatRate: number;
  sdRate: number;
  status: "active" | "inactive";
  isDeleted: boolean;
  createdBy?: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

export type VatServiceModel = Model<IVatCode, Record<string, unknown>>;

export interface ICreateVatCodePayload {
  serviceCode: string;
  serviceName: string;
  section?: string;
  description?: string;
  vatRate: number;
  sdRate: number;
  status: "active" | "inactive";
  createdBy?: Types.ObjectId;
}

export interface IEditVatCodePayload {
  serviceCode?: string;
  serviceName?: string;
  section?: string;
  description?: string;
  vatRate?: number;
  sdRate?: number;
  status?: "active" | "inactive";
  updatedBy?: Types.ObjectId;
}

export interface IVatCodeFilters {
  searchTerm?: string;
  vatRate?: number;
  sdRate?: number;
  status?: "active" | "inactive";
}
