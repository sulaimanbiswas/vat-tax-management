import api from "@/config/axios";
import type { IApiResponse } from "@/interface/response";
import type { MushakEmailTemplate } from "@/modules/message-settings/mushak-email-template";

export async function fetchMessageSettings() {
  const { data } =
    await api.get<IApiResponse<MushakEmailTemplate>>("/message-settings");
  return data.data;
}

export async function updateMessageSettings(template: MushakEmailTemplate) {
  const { data } = await api.patch<IApiResponse<MushakEmailTemplate>>(
    "/message-settings",
    template,
  );
  return data.data;
}
