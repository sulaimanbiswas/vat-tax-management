import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  ICreateVatCodePayload,
  IEditVatCodePayload,
  IVatCode,
} from "@/modules/vat-code/vat-code.interface";

export const createVatCode = async (vatCodeData: ICreateVatCodePayload) => {
  try {
    const response = await api.post<IApiResponse<IVatCode>>(
      "/vat-code",
      vatCodeData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchVatCodes = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  // Vat code-specific filters
  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.status) params.status = filters.status;

  try {
    const response = await api.get<IApiResponse<IVatCode[]>>("/vat-code", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchVatCodeById = async (id: string) => {
  try {
    const response = await api.get<IApiResponse<IVatCode>>(`/vat-code/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateVatCode = async (
  id: string,
  vatCodeData: IEditVatCodePayload,
) => {
  try {
    const response = await api.patch<IApiResponse<IVatCode>>(
      `/vat-code/${id}`,
      vatCodeData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const softDeleteVatCode = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(`/vat-code/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const restoreVatCode = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(
      `/vat-code/restore/${id}`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteVatCode = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(
      `/vat-code/delete/${id}`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchTrashedVatCodes = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.status) params.status = filters.status;

  try {
    const response = await api.get<IApiResponse<IVatCode[]>>(
      "/vat-code/trashed",
      { params },
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
