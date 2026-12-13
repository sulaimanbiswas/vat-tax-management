import z from "zod";
import type { ISupplierPsr } from "./supplier.interface";
import { isPsrFinancialYear } from "./supplier-psr";

export const confirmPsrResetSchema = z.object({
  confirmation: z.literal("confirm", {
    error: 'Type "confirm" to reset supplier PSR.',
  }),
});

export const undoPsrResetSchema = z.object({ batchId: z.uuid() });

const psrFields = {
  psrSubmitted: z.boolean().optional(),
  psrFinancialYear: z
    .string()
    .trim()
    .transform((value) => value || undefined)
    .optional(),
};

const validatePsr = (data: ISupplierPsr, context: z.RefinementCtx) => {
  const { psrSubmitted, psrFinancialYear } = data;
  let message: string | undefined;

  if (psrSubmitted && !psrFinancialYear) {
    message = "Enter the PSR assessment year.";
  } else if (
    psrSubmitted &&
    psrFinancialYear &&
    !isPsrFinancialYear(psrFinancialYear)
  ) {
    message = "Enter consecutive years in YYYY-YY format, e.g. 2026-27.";
  } else if (!psrSubmitted && psrFinancialYear) {
    message = "Select Yes to enter a PSR assessment year.";
  }

  if (message) {
    context.addIssue({ code: "custom", path: ["psrAssessmentYear"], message });
  }
};

const AddressZodSchema = z.object({
  addressLine1: z.string().min(1, "Address Line 1 is required"),
  addressLine2: z.string().optional(),
  cityOrUpazila: z.string().min(1, "City or Upazila is required"),
  stateOrDistrict: z.string().min(1, "State or District is required"),
  postalCode: z.string().optional(),
  country: z.string().min(1, "Country is required"),
});

const ContactPersonZodSchema = z.object({
  name: z.string().optional(),
  designation: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email format").optional().or(z.literal("")),
  isPrimary: z.boolean().default(false).optional(),
});

const BankDetailsZodSchema = z.object({
  bankName: z.string().optional(),
  branchName: z.string().optional(),
  accountName: z.string().optional(),
  accountNumber: z.string().optional(),
  routingNumber: z.string().optional(),
  swiftCode: z.string().optional(),
});

const DocumentZodSchema = z.object({
  title: z.string().min(1, "Document title is required"),
  fileUrl: z.string().url("Invalid file URL"),
  expiryDate: z.coerce.date().optional(),
});

export const createSupplierZodSchema = z
  .object({
    companyName: z.string().min(1, "Company Name is required"),
    displayName: z.string().optional(),
    website: z.string().url("Invalid URL format").optional().or(z.literal("")),

    primaryPhone: z.string().min(1, "Primary phone number is required"),
    primaryEmail: z
      .string()
      .email("Invalid email format")
      .optional()
      .or(z.literal("")),

    address: z.object({
      billing: AddressZodSchema,
      headOffice: AddressZodSchema.optional(),
    }),

    contactPersons: z
      .array(ContactPersonZodSchema)
      .min(1, "At least one contact person is required"),

    binNumber: z.string().optional(),
    tinNumber: z.string().optional(),
    tradeLicenseNo: z.string().optional(),
    ...psrFields,
    nidNumber: z.string().optional(),

    contractStartDate: z.coerce.date().optional(),

    supplierType: z.enum(["individual", "company"]),
    supplierCategory: z.enum(["local", "foreign"]),
    supplyType: z.enum(["goods", "services", "both"]),
    industrySector: z.string().optional(),

    bankDetails: BankDetailsZodSchema.optional(),
    paymentTerms: z.string().optional(),
    currency: z.string().optional(),

    creditLimit: z
      .number()
      .nonnegative("Credit limit must be a positive number")
      .optional(),
    defaultVatRate: z.number().nonnegative().optional(),
    defaultTaxRate: z.number().nonnegative().optional(),

    documents: z.array(DocumentZodSchema).optional(),

    status: z
      .enum(["active", "inactive", "suspended", "blacklisted"])
      .default("active"),
    notes: z.string().optional(),
  })
  .superRefine(validatePsr);

export const updateSupplierZodSchema = z
  .object({
    companyName: z.string().min(1, "Company Name is required").optional(),
    displayName: z.string().optional(),
    website: z.string().url("Invalid URL format").optional().or(z.literal("")),

    primaryPhone: z
      .string()
      .min(1, "Primary phone number is required")
      .optional(),
    primaryEmail: z
      .string()
      .email("Invalid email format")
      .optional()
      .or(z.literal("")),

    address: z
      .object({
        billing: AddressZodSchema.partial().optional(),
        headOffice: AddressZodSchema.partial().optional(),
      })
      .optional(),

    contactPersons: z.array(ContactPersonZodSchema.partial()).optional(),

    binNumber: z.string().optional(),
    tinNumber: z.string().optional(),
    tradeLicenseNo: z.string().optional(),
    ...psrFields,
    nidNumber: z.string().optional(),

    contractStartDate: z.coerce.date().optional(),

    supplierType: z.enum(["individual", "company"]).optional(),
    supplierCategory: z.enum(["local", "foreign"]).optional(),
    supplyType: z.enum(["goods", "services", "both"]).optional(),
    industrySector: z.string().optional(),

    bankDetails: BankDetailsZodSchema.partial().optional(),
    paymentTerms: z.string().optional(),
    currency: z.string().optional(),

    creditLimit: z.number().nonnegative().optional(),
    defaultVatRate: z.number().nonnegative().optional(),
    defaultTaxRate: z.number().nonnegative().optional(),

    documents: z.array(DocumentZodSchema.partial()).optional(),

    status: z
      .enum(["active", "inactive", "suspended", "blacklisted"])
      .optional(),
    notes: z.string().optional(),
  })
  .superRefine(validatePsr)
  .refine(
    (data: Record<string, unknown>) => Object.keys(data).length > 0,
    "At least one field must be provided for update",
  );
