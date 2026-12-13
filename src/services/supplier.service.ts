import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  ICreateSupplierPayload,
  IEditSupplierPayload,
  IPsrResetBatch,
  IPsrResetResult,
  ISupplier,
} from "@/modules/supplier/supplier.interface";

export const createSupplier = async (supplierData: ICreateSupplierPayload) => {
  try {
    const response = await api.post<IApiResponse<ISupplier>>(
      "/supplier",
      supplierData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchSuppliers = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  // Supplier-specific filters
  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.status) params.status = filters.status;
  if (filters?.supplierType) params.supplierType = filters.supplierType;
  if (filters?.supplierCategory)
    params.supplierCategory = filters.supplierCategory;
  if (filters?.supplyType) params.supplyType = filters.supplyType;

  try {
    const response = await api.get<IApiResponse<ISupplier[]>>("/supplier", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchSupplierById = async (id: string) => {
  try {
    const response = await api.get<IApiResponse<ISupplier>>(`/supplier/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateSupplier = async (
  id: string,
  supplierData: IEditSupplierPayload,
) => {
  try {
    const response = await api.patch<IApiResponse<ISupplier>>(
      `/supplier/${id}`,
      supplierData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

const psrResetPath = "/supplier/reset-outdated-psr";

export const resetOutdatedSupplierPsr = async (confirmation: string) => {
  const response = await api.post<IApiResponse<IPsrResetResult>>(psrResetPath, {
    confirmation,
  });
  return response.data;
};

export const fetchUndoableSupplierPsrResets = async (signal?: AbortSignal) => {
  type Batch = Omit<IPsrResetBatch, "resetAt" | "expiresAt"> & {
    resetAt: string;
    expiresAt: string;
  };
  const response = await api.get<IApiResponse<Batch[]>>(psrResetPath, {
    signal,
  });
  return response.data;
};

export const undoSupplierPsrReset = async (batchId: string) => {
  const response = await api.patch<IApiResponse<{ restoredCount: number }>>(
    psrResetPath,
    { batchId },
  );
  return response.data;
};

export const softDeleteSupplier = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(`/supplier/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const restoreSupplier = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(
      `/supplier/${id}/restore`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteSupplier = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(
      `/supplier/${id}/delete`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchTrashedSuppliers = async (filters: any) => {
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
    const response = await api.get<IApiResponse<ISupplier[]>>(
      "/supplier/trash",
      { params },
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
