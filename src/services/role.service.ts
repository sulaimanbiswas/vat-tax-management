import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  ICreateRolePayload,
  IEditRolePayload,
  IRole,
} from "@/modules/role/role.interface";

export const createRole = async (roleData: ICreateRolePayload) => {
  try {
    const response = await api.post<IApiResponse<IRole>>("/role", roleData);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchRoles = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.role) params.role = filters.role;
  if (filters?.status) params.status = filters.status;
  if (filters?.type) params.type = filters.type;
  if (filters?.assignable) params.assignable = "true";

  try {
    const response = await api.get<IApiResponse<IRole[]>>("/role", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchRoleById = async (id: string) => {
  try {
    const response = await api.get<IApiResponse<IRole>>(`/role/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateRole = async (id: string, roleData: IEditRolePayload) => {
  try {
    const response = await api.patch<IApiResponse<IRole>>(
      `/role/${id}`,
      roleData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const softDeleteRole = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(`/role/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const restoreRole = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(`/role/${id}/restore`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteRole = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(`/role/${id}/delete`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchTrashedRoles = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.role) params.role = filters.role;
  if (filters?.status) params.status = filters.status;
  if (filters?.type) params.type = filters.type;

  try {
    const response = await api.get<IApiResponse<IRole[]>>("/role/trash", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
