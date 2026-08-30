import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import { CompanySettingsPayload } from "@/modules/company-settings/company-settings.validation";

export const fetchCompanySettings = async () => {
  const response =
    await api.get<IApiResponse<CompanySettingsPayload>>("/company-settings");
  return response.data;
};

export const saveCompanySettings = async (payload: CompanySettingsPayload) => {
  const response = await api.patch<IApiResponse<CompanySettingsPayload>>(
    "/company-settings",
    payload,
  );
  return response.data;
};
