import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  ICreateVdsTdsPayload,
  IEditVdsTdsPayload,
  IVdsTds,
} from "@/modules/vds-tds/vds-tds.interface";
import { format } from "date-fns";

export const downloadVdsTdsExcel = async (filters: Record<string, string>) => {
  try {
    const response = await api.get<Blob>("/vds-tds/export", {
      params: filters,
      responseType: "blob",
    });
    const url = URL.createObjectURL(response.data);
    const link = document.createElement("a");
    link.href = url;
    link.download = "VDS-TDS-Assessments.xlsx";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) {
    const response = (error as { response?: { data?: Blob } }).response;
    if (response?.data instanceof Blob) {
      const text = await response.data.text();
      let message = "Could not download Excel. Please try again.";
      try {
        message = JSON.parse(text).message || message;
      } catch {
        /* Non-JSON server error. */
      }
      throw new Error(message);
    }
    throw error;
  }
};

export const createVdsTds = async (
  supplierData: Omit<ICreateVdsTdsPayload, "createdBy">,
) => {
  try {
    const response = await api.post<IApiResponse<IVdsTds>>(
      "/vds-tds",
      supplierData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchVdsTds = async (filters: any, signal?: AbortSignal) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.supplierId) params.supplierId = filters.supplierId;
  if (filters?.vatCodeId) params.vatCodeId = filters.vatCodeId;
  // VdsTds-specific filters
  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.status) params.status = filters.status;
  if (filters?.supplierType) params.supplierType = filters.supplierType;
  if (filters?.supplierCategory)
    params.supplierCategory = filters.supplierCategory;
  if (filters?.supplyType) params.supplyType = filters.supplyType;
  if (filters?.date?.from) {
    params.startFrom = format(filters.date.from, "yyyy-MM-dd");
    params.endTo = format(filters.date.to ?? filters.date.from, "yyyy-MM-dd");
  }

  try {
    const response = await api.get<IApiResponse<IVdsTds[]>>("/vds-tds", {
      params,
      signal,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchVdsTdsById = async (id: string) => {
  try {
    const response = await api.get<IApiResponse<IVdsTds>>(`/vds-tds/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchMushakReport = async (filters: any) => {
  const params: Record<string, string> = {};

  if (filters?.supplierId) params.supplierId = filters.supplierId;
  if (filters?.vatCodeId) params.vatCodeId = filters.vatCodeId;
  if (filters?.supplyType) params.supplyType = filters.supplyType;
  if (filters?.status) params.status = filters.status;
  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;

  if (filters?.date?.from) {
    params.startFrom = format(filters.date.from, "yyyy-MM-dd");
    params.endTo = format(filters.date.to ?? filters.date.from, "yyyy-MM-dd");
  }

  try {
    const response = await api.get<IApiResponse<IVdsTds[]>>("/vds-tds/report", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateVdsTds = async (
  id: string,
  supplierData: IEditVdsTdsPayload,
) => {
  try {
    const response = await api.patch<IApiResponse<IVdsTds>>(
      `/vds-tds/${id}`,
      supplierData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const softDeleteVdsTds = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(`/vds-tds/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const restoreVdsTds = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(
      `/vds-tds/${id}/restore`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteVdsTds = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(
      `/vds-tds/${id}/delete`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchTrashedVdsTds = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.status) params.status = filters.status;
  if (filters?.supplierType) params.supplierType = filters.supplierType;
  if (filters?.supplierCategory)
    params.supplierCategory = filters.supplierCategory;

  try {
    const response = await api.get<IApiResponse<IVdsTds[]>>("/vds-tds/trash", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
