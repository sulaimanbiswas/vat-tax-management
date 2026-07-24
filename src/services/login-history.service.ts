import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import { ILoginHistory } from "@/modules/login-history/login-history.interface";

export const fetchLoginHistory = async (filters: Record<string, any> = {}) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.userId) params.userId = filters.userId;
  if (filters?.action) params.action = filters.action;
  if (filters?.status) params.status = filters.status;
  if (filters?.startDate) params.startDate = filters.startDate;
  if (filters?.endDate) params.endDate = filters.endDate;

  try {
    const response = await api.get<IApiResponse<ILoginHistory[]>>(
      "/login-history",
      { params },
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
