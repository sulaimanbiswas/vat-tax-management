import z from "zod";

export const createVdsTdsZodSchema = z.object({
  supplierId: z.string().min(1, "Supplier ID is required"),
  vatCodeId: z.string().min(1, "VAT Code ID is required"),
  supplierName: z.string().min(1, "Supplier Name is required"),
  supplierBinNumber: z.string().optional(),
  supplierAddress: z.string().optional(),
  vatServiceCode: z.string().optional(),
  supplierType: z.enum(["goods", "services"]),
  isMfgStd: z.boolean().optional(),
  isIncludedInVat: z.boolean().optional(),
  mushakNo: z.string().optional(),
  mushakDate: z.coerce.date().optional(),
  invoiceNo: z.string().optional(),
  invoiceDate: z.coerce.date().optional(),
  invoiceAmount: z.number().nonnegative().optional(),
  vatRate: z.number().nonnegative().optional(),
  taxRate: z.number().nonnegative().optional(),
  vdsAmount: z.number().nonnegative().optional(),
  tdsAmount: z.number().nonnegative().optional(),
  netPayableAmount: z.number().nonnegative().optional(),
  status: z.enum(["draft", "finalized", "cancelled"]).default("draft"),
  createdBy: z.string(),
});

export const updateVdsTdsZodSchema = createVdsTdsZodSchema.partial();

export const vdsTdsCreatePayload = z.object({
  supplierId: z.string().min(1, "Supplier ID is required"),
  vatCodeId: z.string().min(1, "VAT Code ID is required"),
  supplierName: z.string().min(1, "Supplier Name is required"),
  supplierBinNumber: z.string().optional(),
  supplierAddress: z.string().optional(),
  vatServiceCode: z.string().optional(),
  supplierType: z.enum(["goods", "services"]),
  isMfgStd: z.boolean().optional(),
  isIncludedInVat: z.boolean().optional(),
  mushakNo: z.string().optional(),
  mushakDate: z.coerce.date().optional(),
  invoiceNo: z.string().optional(),
  invoiceDate: z.coerce.date().optional(),
  invoiceAmount: z.string().optional(),
  vatRate: z.string().optional(),
  taxRate: z.string().optional(),
  vdsAmount: z.string().optional(),
  tdsAmount: z.string().optional(),
  netPayableAmount: z.string().optional(),
  status: z.enum(["draft", "finalized", "cancelled"]).default("draft"),
});

export const vdsTdsUpdatePayload = vdsTdsCreatePayload.partial();
