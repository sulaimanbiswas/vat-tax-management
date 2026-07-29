import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  ICreateRolePayload,
  IEditRolePayload,
  IRole,
} from "@/modules/role/role.interface";

export const fetchPermissions = async () => {
  try {
    const response = await api.get<IApiResponse<string[]>>("/permission");
    return response.data;
  } catch (error) {
    throw error;
  }
};
