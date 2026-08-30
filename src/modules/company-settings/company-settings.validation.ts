import z from "zod";

const optionalText = z.string().trim().optional().or(z.literal(""));
const optionalDate = z.preprocess(
  (value) => (value === "" || value === null ? undefined : value),
  z.coerce.date().optional(),
);

const addressSchema = z.object({
  addressLine1: z.string().trim(),
  addressLine2: optionalText,
  area: optionalText,
  city: optionalText,
  district: optionalText,
  division: optionalText,
  postalCode: optionalText,
  country: z.string().trim().min(1, "Country is required"),
});

export const companySettingsSchema = z.object({
  company: z.object({
    legalName: z.string().trim().min(1, "Legal company name is required"),
    tradingName: optionalText,
    nameBangla: optionalText,
    organizationType: optionalText,
    businessNature: optionalText,
    incorporationNo: optionalText,
    incorporationDate: optionalDate,
    tradeLicenseNo: optionalText,
    tradeLicenseExpiry: optionalDate,
    website: optionalText,
    email: z.string().email().optional().or(z.literal("")),
    phone: optionalText,
  }),
  tax: z.object({
    bin: z.string().trim().min(1, "BIN is required"),
    tin: optionalText,
    vatRegistrationDate: optionalDate,
    vatRegistrationType: z.enum(["central", "branch", "turnover"]).optional(),
    customsBondLicenseNo: optionalText,
    economicActivityCode: optionalText,
    taxCircle: optionalText,
    taxZone: optionalText,
  }),
  registeredAddress: addressSchema,
  businessAddress: addressSchema,
  nbrJurisdiction: z.object({
    commissionerate: optionalText,
    division: optionalText,
    circle: optionalText,
  }),
  authorizedOfficer: z.object({
    name: optionalText,
    designation: optionalText,
    mobile: optionalText,
    email: z.string().email().optional().or(z.literal("")),
  }),
  bank: z.object({
    bankName: optionalText,
    branchName: optionalText,
    accountName: optionalText,
    accountNumber: optionalText,
    routingNumber: optionalText,
    swiftCode: optionalText,
  }),
});

export type CompanySettingsPayload = z.infer<typeof companySettingsSchema>;
