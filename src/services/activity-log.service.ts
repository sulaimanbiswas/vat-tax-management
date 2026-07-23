import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import { IActivityLog } from "@/modules/activity-log/activity-log.interface";

export const fetchActivityLogs = async (filters: any) => {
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
    const response = await api.get<IApiResponse<IActivityLog[]>>(
      "/activity-log",
      { params },
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
