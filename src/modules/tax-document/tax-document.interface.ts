import { Document, Model, Types } from "mongoose";
import type { TdsRecipientSnapshot } from "./tds-snapshot";
import type { ChallanSnapshot } from "../challan/challan-snapshot";

export interface ITaxDocumentIssuer {
  name: string;
  designation?: string;
  phone?: string;
  email?: string;
  withholdingId?: string;
  signatureUrl?: string;
  sealUrl?: string;
}

export interface ITaxDocument extends Document {
  batchId?: string;
  supplierRecipient?: { supplierId: string; name: string };
  supplierDelivery?: {
    status: "sending" | "sent" | "failed";
    email: string;
    sentAt?: Date;
    sentBy: string;
  };
  challanSnapshots?: ChallanSnapshot[];
  issuerSnapshot?: ITaxDocumentIssuer;
  documentType: string;
  documentNumber: string;
  sequence: number;
  fiscalYear: string;
  issueDate: Date;
  periodStart?: Date;
  periodEnd?: Date;
  selectionMode: "previous-month" | "filtered";
  filters: Record<string, unknown>;
  tdsDetails?: ITdsCertificateDetails;
  tdsRecipients?: TdsRecipientSnapshot[];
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
  shareTokenDigest?: string;
  shareExpiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type TaxDocumentModel = Model<ITaxDocument, Record<string, unknown>>;

export interface IGenerateTaxDocumentPayload {
  documentType: "mushak-6.6" | "tds-certificate";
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

export interface ITdsCertificateDetails {
  recipientName: string;
  recipientAddress: string;
  hasTin: boolean;
  recipientTin?: string;
  withholdingId: string;
  deductionDate: string;
  description: string;
  section: string;
  remarks?: string;
  amountInWords: string;
  challans: Array<{
    number: string;
    date: string;
    bank: string;
    totalAmount: number;
    certificateAmount: number;
    remarks?: string;
  }>;
}
