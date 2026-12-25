import dbConnect from "@/config/dbConnect";
import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";
import CompanySettings from "./company-settings.model";
import { CompanySettingsPayload } from "./company-settings.validation";

export const formatSettingsAddress = (address?: {
  addressLine1?: string;
  addressLine2?: string;
  area?: string;
  city?: string;
  district?: string;
  division?: string;
  postalCode?: string;
  country?: string;
}) =>
  [
    address?.addressLine1,
    address?.addressLine2,
    address?.area,
    address?.city,
    address?.district,
    address?.division,
    address?.postalCode,
    address?.country,
  ]
    .filter(Boolean)
    .join(", ");

const getDefaults = () => ({
  singletonKey: "primary" as const,
  company: {
    legalName: ENV.COMPANY_NAME || "",
    tradingName: "",
    nameBangla: "",
    organizationType: "",
    businessNature: "",
    incorporationNo: "",
    tradeLicenseNo: "",
    website: "",
    email: "",
    phone: "",
  },
  tax: {
    bin: ENV.COMPANY_BIN || "",
    tin: "",
    customsBondLicenseNo: "",
    economicActivityCode: "",
    taxCircle: "",
    taxZone: "",
  },
  registeredAddress: {
    addressLine1: ENV.COMPANY_ADDRESS || "",
    addressLine2: "",
    area: "",
    city: "",
    district: "",
    division: "",
    postalCode: "",
    country: "Bangladesh",
  },
  businessAddress: {
    addressLine1: ENV.COMPANY_ADDRESS || "",
    addressLine2: "",
    area: "",
    city: "",
    district: "",
    division: "",
    postalCode: "",
    country: "Bangladesh",
  },
  nbrJurisdiction: { commissionerate: "", division: "", circle: "" },
  authorizedOfficer: { name: "", designation: "", mobile: "", email: "" },
  bank: {
    bankName: "",
    branchName: "",
    accountName: "",
    accountNumber: "",
    routingNumber: "",
    swiftCode: "",
  },
});

const getCompanySettings = async () => {
  const existing = await CompanySettings.findOne({
    singletonKey: "primary",
  })
    .select("-fiscal -documents -compliance -notifications")
    .lean();
  if (existing) return existing;
  const defaults = getDefaults();
  return {
    company: defaults.company,
    tax: defaults.tax,
    registeredAddress: defaults.registeredAddress,
    businessAddress: defaults.businessAddress,
    nbrJurisdiction: defaults.nbrJurisdiction,
    authorizedOfficer: defaults.authorizedOfficer,
    bank: defaults.bank,
  };
};

export const getWorkspaceCompany = async () => {
  const fallback = {
    name: ENV.COMPANY_NAME || "YKK Bangladesh Pte. Ltd.",
    address: ENV.COMPANY_ADDRESS || "Dhaka Export Processing Zone, Savar",
  };
  try {
    await dbConnect();
    const settings = await getCompanySettings();
    return {
      name: settings.company?.legalName || fallback.name,
      address: settings.businessAddress?.addressLine1
        ? formatSettingsAddress(settings.businessAddress)
        : "",
    };
  } catch {
    return fallback;
  }
};

const updateCompanySettings = async (
  payload: CompanySettingsPayload,
  userId: string,
) => {
  const result = await CompanySettings.findOneAndUpdate(
    { singletonKey: "primary" },
    { ...payload, updatedBy: userId },
    { upsert: true, returnDocument: "after", runValidators: true },
  ).lean();

  if (!result) throw new ApiError(400, "Failed to save company settings");
  return result;
};

const companySettingsServices = {
  getCompanySettings,
  updateCompanySettings,
};

export default companySettingsServices;
