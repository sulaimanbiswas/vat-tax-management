import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import { DocumentSettingsPayload } from "@/modules/document-settings/document-settings.validation";

export const fetchDocumentSettings = async () => {
  const response =
    await api.get<IApiResponse<DocumentSettingsPayload>>("/document-settings");
  return response.data;
};

export const saveDocumentSettings = async (
  payload: DocumentSettingsPayload,
) => {
  const response = await api.patch<IApiResponse<DocumentSettingsPayload>>(
    "/document-settings",
    payload,
  );
  return response.data;
};
