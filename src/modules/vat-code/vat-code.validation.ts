import z from "zod";

export const createVatCodeZodSchema = z.object({
  serviceCode: z.string().min(1, "Service code is required"),
  serviceName: z.string().min(1, "Service name is required"),
  section: z
    .string()
    .trim()
    .max(100, "Section cannot exceed 100 characters")
    .optional(),
  description: z.string().optional(),
  vatRate: z
    .number()
    .min(0, "VAT rate must be a positive number")
    .max(100, "VAT rate cannot exceed 100"),
  sdRate: z
    .number()
    .min(0, "TDS rate must be a positive number")
    .max(100, "TDS rate cannot exceed 100"),
  status: z.enum(["active", "inactive"]).default("active"),
});

export const updateVatCodeZodSchema = createVatCodeZodSchema.partial();

export const createVatCodeFormSchema = z.object({
  serviceCode: z.string().min(1, "Service code is required"),
  serviceName: z.string().min(1, "Service name is required"),
  section: z
    .string()
    .trim()
    .max(100, "Section cannot exceed 100 characters")
    .optional(),
  description: z.string().optional(),
  vatRate: z
    .number()
    .min(0, "VAT rate must be between 0 and 100")
    .max(100, "VAT rate must be between 0 and 100")
    .optional(),
  sdRate: z
    .number()
    .min(0, "TDS rate must be between 0 and 100")
    .max(100, "TDS rate must be between 0 and 100")
    .optional(),
  status: z.enum(["active", "inactive"]),
});

export const updateVatCodeFormSchema = createVatCodeFormSchema.partial();
