import { Document, Model, Types } from "mongoose";

export interface IVdsTds extends Document {
  challanLocked?: boolean;
  vdsChallanCreated?: boolean;
  tdsChallanCreated?: boolean;
  supplierId: Types.ObjectId;
  vatCodeId: Types.ObjectId;

  supplierName: string;
  supplierBinNumber?: string;
  supplierTinNumber?: string;
  supplierAddress?: string;
  vatServiceCode?: string;

  supplyType: "goods" | "services";
  isMfgStd?: boolean;
  isIncludedInVat?: boolean;
  mushakNo?: string;
  mushakDate?: Date;
  invoiceNo?: string;
  invoiceDate?: Date;
  remark?: string;
  invoiceAmount?: number;

  vatRate?: number;
  taxRate?: number;

  vdsAmount?: number;
  tdsAmount?: number;
  netPayableAmount?: number;

  status: "draft" | "finalized" | "cancelled";
  isDeleted: boolean;
  createdBy: Types.ObjectId;
  updatedBy?: Types.ObjectId;
  deletedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt?: Date;
}

// Model Type
export type VdsTdsModel = Model<IVdsTds, Record<string, unknown>>;

export interface ICreateVdsTdsPayload {
  supplierId: string;
  vatCodeId: string;

  supplierName: string;
  supplierBinNumber?: string;
  supplierTinNumber?: string;
  supplierAddress?: string;
  vatServiceCode?: string;

  supplyType: "goods" | "services";
  isMfgStd?: boolean;
  isIncludedInVat?: boolean;
  mushakNo?: string;
  mushakDate?: Date;
  invoiceNo?: string;
  invoiceDate?: Date;
  remark?: string;
  invoiceAmount?: number;

  vatRate?: number;
  taxRate?: number;
  vdsAmount?: number;
  tdsAmount?: number;
  netPayableAmount?: number;

  status: "draft" | "finalized" | "cancelled";

  createdBy: string;
}

export interface IEditVdsTdsPayload {
  supplierId?: string;
  vatCodeId?: string;

  supplierName?: string;
  supplierBinNumber?: string;
  supplierTinNumber?: string;
  supplierAddress?: string;
  vatServiceCode?: string;

  supplyType?: "goods" | "services";
  isMfgStd?: boolean;
  isIncludedInVat?: boolean;
  mushakNo?: string;
  mushakDate?: Date;
  invoiceNo?: string;
  invoiceDate?: Date;
  remark?: string;
  invoiceAmount?: number;

  vatRate?: number;
  taxRate?: number;
  vdsAmount?: number;
  tdsAmount?: number;
  netPayableAmount?: number;

  status?: "draft" | "finalized" | "cancelled";

  updatedBy?: string;
}

export interface IVdsTdsFilters {
  searchTerm?: string;
  supplierId?: string;
  vatCodeId?: string;
  supplyType?: "goods" | "services";
  status?: "draft" | "finalized" | "cancelled";
  startFrom?: Date;
  endTo?: Date;
}
