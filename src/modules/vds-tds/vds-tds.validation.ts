import z from "zod";

const remarkSchema = z.string().trim().max(1000).optional();

export const createVdsTdsZodSchema = z.object({
  supplierId: z.string().min(1, "Supplier ID is required"),
  vatCodeId: z.string().min(1, "VAT Code ID is required"),
  supplierName: z.string().min(1, "Supplier Name is required"),
  supplierBinNumber: z.string().optional(),
  supplierTinNumber: z.string().optional(),
  supplierAddress: z.string().optional(),
  vatServiceCode: z.string().optional(),
  supplyType: z.enum(["goods", "services"]),
  isMfgStd: z.boolean().optional(),
  isIncludedInVat: z.boolean().optional(),
  mushakNo: z.string().optional(),
  mushakDate: z.coerce.date().optional(),
  invoiceNo: z.string().optional(),
  invoiceDate: z.coerce.date().optional(),
  remark: remarkSchema,
  invoiceAmount: z.number().optional(),
  vatRate: z.number().optional(),
  taxRate: z.number().optional(),
  vdsAmount: z.number().optional(),
  tdsAmount: z.number().optional(),
  netPayableAmount: z.number().optional(),
  status: z.enum(["draft", "finalized", "cancelled"]).default("draft"),
  createdBy: z.string(),
});

export const updateVdsTdsZodSchema = createVdsTdsZodSchema.partial();

export const vdsTdsCreatePayload = z.object({
  supplierId: z.string().min(1, "Supplier ID is required"),
  vatCodeId: z.string().min(1, "VAT Code ID is required"),
  supplierName: z.string().min(1, "Supplier Name is required"),
  supplierBinNumber: z.string().optional(),
  supplierTinNumber: z.string().optional(),
  supplierAddress: z.string().optional(),
  vatServiceCode: z.string().optional(),
  supplyType: z.enum(["goods", "services"]),
  isMfgStd: z.boolean().optional(),
  isIncludedInVat: z.boolean().optional(),
  mushakNo: z.string().optional(),
  mushakDate: z.date().optional(),
  invoiceNo: z.string().optional(),
  invoiceDate: z.date().optional(),
  remark: remarkSchema,
  invoiceAmount: z.string().optional(),
  vatRate: z.string().optional(),
  taxRate: z.string().optional(),
  vdsAmount: z.string().optional(),
  tdsAmount: z.string().optional(),
  netPayableAmount: z.string().optional(),
  status: z.enum(["draft", "finalized", "cancelled"]),
});

export const vdsTdsUpdatePayload = vdsTdsCreatePayload.partial();
