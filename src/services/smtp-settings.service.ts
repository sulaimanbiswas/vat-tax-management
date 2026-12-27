import api from "@/config/axios";
import type { IApiResponse } from "@/interface/response";
import type {
  SmtpSettingsPayload,
  SmtpSettingsView,
} from "@/modules/smtp-settings/smtp-settings.validation";

export const fetchSmtpSettings = async () => {
  const { data } =
    await api.get<IApiResponse<SmtpSettingsView>>("/smtp-settings");
  return data.data;
};

export const updateSmtpSettings = async (settings: SmtpSettingsPayload) => {
  const { data } = await api.patch<IApiResponse<SmtpSettingsView>>(
    "/smtp-settings",
    settings,
  );
  return data.data;
};
