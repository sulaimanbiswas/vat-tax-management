import api from "@/config/axios";
import { IUser } from "@/interface/auth";
import { IApiResponse } from "@/interface/response";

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
    const response = await api.get<IApiResponse<IUser[]>>("/user", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};
