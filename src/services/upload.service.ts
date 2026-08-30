import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import { UploadKind, UploadScope } from "@/modules/upload/upload.constants";

type UploadedAsset = {
  url: string;
  filename: string;
  contentType: string;
  size: number;
};

export const uploadAsset = async (
  file: File,
  scope: UploadScope,
  kind: UploadKind,
) => {
  const body = new FormData();
  body.append("file", file);
  body.append("scope", scope);
  body.append("kind", kind);
  const response = await api.post<IApiResponse<UploadedAsset>>(
    "/asset-upload",
    body,
  );
  return response.data;
};
