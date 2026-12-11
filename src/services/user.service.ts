import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  ICreateUserPayload,
  IEditUserPayload,
  IUser,
} from "@/modules/user/user.interface";

type ListedUser = Omit<IUser, "role"> & {
  role: { name: string; permissions: string[] } | null;
};

export const createUser = async (payload: ICreateUserPayload) => {
  try {
    const response = await api.post<IApiResponse<IUser>>("/user", payload);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchUsers = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.role) params.role = filters.role;
  if (filters?.status) params.status = filters.status;
  if (filters?.type) params.type = filters.type;

  try {
    const response = await api.get<IApiResponse<ListedUser[]>>("/user", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchUserById = async (id: string) => {
  try {
    const response = await api.get<IApiResponse<IUser>>(`/user/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updateUser = async (id: string, payload: IEditUserPayload) => {
  try {
    const response = await api.patch<IApiResponse<IUser>>(
      `/user/${id}`,
      payload,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const softDeleteUser = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(`/user/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const restoreUser = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(`/user/${id}/restore`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deleteUser = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(`/user/${id}/delete`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchTrashedUsers = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.role) params.role = filters.role;
  if (filters?.status) params.status = filters.status;
  if (filters?.type) params.type = filters.type;

  try {
    const response = await api.get<IApiResponse<IUser[]>>("/user/trash", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
