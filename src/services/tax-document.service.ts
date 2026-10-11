import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  IGenerateTaxDocumentPayload,
  ITaxDocument,
} from "@/modules/tax-document/tax-document.interface";

export const generateTaxDocument = async (
  payload: IGenerateTaxDocumentPayload,
) => {
  const response = await api.post<IApiResponse<ITaxDocument>>(
    "/tax-document",
    payload,
  );
  return response.data;
};

export const fetchTaxDocumentById = async (id: string) => {
  const response = await api.get<IApiResponse<ITaxDocument>>(
    `/tax-document/${id}`,
  );
  return response.data;
};

export const fetchPublicTaxDocumentById = async (id: string) => {
  const response = await fetch(`/api/public/tax-document/${id}`, {
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Shared Tax document could not be loaded");
  return (await response.json()) as IApiResponse<ITaxDocument>;
};

export const fetchTaxDocuments = async (filters: {
  page?: number;
  limit?: number;
  documentType?: string;
}) => {
  const response = await api.get<IApiResponse<ITaxDocument[]>>(
    "/tax-document",
    { params: filters },
  );
  return response.data;
};

export const deleteTaxDocument = async (id: string) => {
  const response = await api.delete<IApiResponse<ITaxDocument>>(
    `/tax-document/${id}`,
  );
  return response.data;
};
