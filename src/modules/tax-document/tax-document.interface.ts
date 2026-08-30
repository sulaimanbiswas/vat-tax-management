import { Document, Model, Types } from "mongoose";

export interface ITaxDocument extends Document {
  documentType: string;
  documentNumber: string;
  sequence: number;
  fiscalYear: string;
  issueDate: Date;
  periodStart?: Date;
  periodEnd?: Date;
  selectionMode: "previous-month" | "filtered";
  filters: Record<string, unknown>;
  companySnapshot: Record<string, unknown>;
  items: Array<Record<string, unknown>>;
  sourceRecordIds: Types.ObjectId[];
  totals: {
    recordCount: number;
    invoiceAmount: number;
    vatAmount: number;
    vdsAmount: number;
    tdsAmount: number;
    netPayableAmount: number;
  };
  status: "issued" | "voided";
  createdBy: Types.ObjectId;
  voidedBy?: Types.ObjectId;
  voidedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type TaxDocumentModel = Model<ITaxDocument, Record<string, unknown>>;

export interface IGenerateTaxDocumentPayload {
  documentType: "mushak-6.6";
  filters?: {
    supplierId?: string;
    vatCodeId?: string;
    supplyType?: "goods" | "services";
    status?: "draft" | "finalized" | "cancelled";
    searchTerm?: string;
    startFrom?: string;
    endTo?: string;
  };
}
