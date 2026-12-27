import api, { refreshSession } from "@/config/axios";
import type { TaxDocumentCertificate } from "@/modules/tax-document/tax-document.service";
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
  const response = await fetchCertificate(
    `/api/public/tax-document/${encodeURIComponent(id)}`,
  );
  if (!response.ok) throw new Error("Shared Tax document could not be loaded");
  return (await response.json()) as IApiResponse<TaxDocumentCertificate>;
};

const fetchCertificate = async (url: string) => {
  const token = new URLSearchParams(window.location.hash.slice(1)).get("share");
  const options: RequestInit = {
    cache: "no-store",
    headers: token ? { "x-document-share": token } : undefined,
  };
  const response = await fetch(url, options);
  if (response.status !== 401 || token) return response;
  await refreshSession();
  return fetch(url, options);
};

export const updateTaxDocumentShare = async (
  id: string,
  action: "issue" | "revoke",
) => {
  const response = await api.patch<
    IApiResponse<{
      token: string;
      expiresAt: string;
      documentType: string;
    } | null>
  >(`/tax-document/${encodeURIComponent(id)}`, { action });
  return response.data;
};

export const fetchTaxDocuments = async (filters: {
  page?: number;
  limit?: number;
  documentType?: string;
  batchId?: string;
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

export const generateMushakBatch = async (payload: {
  batchId: string;
  filters: IGenerateTaxDocumentPayload["filters"];
}) => {
  const { data } = await api.post<
    IApiResponse<{ batchId: string; count: number }>
  >("/tax-document/mushak-batch", payload);
  return data.data;
};

export const fetchMushakEmailRecipient = async (id: string) => {
  const { data } = await api.get<
    IApiResponse<{
      name: string;
      email: string | null;
      documentNumber: string;
      delivery?: ITaxDocument["supplierDelivery"];
    }>
  >(`/tax-document/${id}/supplier-email`);
  return data.data;
};

export const sendMushakEmail = async (id: string, email: string) => {
  const { data } = await api.post<
    IApiResponse<ITaxDocument["supplierDelivery"]>
  >(`/tax-document/${id}/supplier-email`, { email });
  return data;
};
