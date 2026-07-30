import api from "@/config/axios";
import { IApiResponse } from "@/interface/response";
import {
  ICreatePatientPayload,
  IEditPatientPayload,
  IPatient,
} from "@/modules/patient/patient.interface";

export const createPatient = async (patientData: ICreatePatientPayload) => {
  try {
    const response = await api.post<IApiResponse<IPatient>>(
      "/patient",
      patientData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchPatients = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.role) params.role = filters.role;
  if (filters?.status) params.status = filters.status;
  if (filters?.type) params.type = filters.type;

  try {
    const response = await api.get<IApiResponse<IPatient[]>>("/patient", {
      params,
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchPatientById = async (id: string) => {
  try {
    const response = await api.get<IApiResponse<IPatient>>(`/patient/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const updatePatient = async (
  id: string,
  patientData: IEditPatientPayload,
) => {
  try {
    const response = await api.patch<IApiResponse<IPatient>>(
      `/patient/${id}`,
      patientData,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const softDeletePatient = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(`/patient/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const restorePatient = async (id: string) => {
  try {
    const response = await api.put<IApiResponse<null>>(
      `/patient/restore/${id}`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const deletePatient = async (id: string) => {
  try {
    const response = await api.delete<IApiResponse<null>>(
      `/patient/delete/${id}`,
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};

export const fetchTrashedPatients = async (filters: any) => {
  const params: Record<string, string | number> = {
    page: filters.page,
    limit: filters.limit,
  };

  if (filters?.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters?.role) params.role = filters.role;
  if (filters?.status) params.status = filters.status;
  if (filters?.type) params.type = filters.type;

  try {
    const response = await api.get<IApiResponse<IPatient[]>>(
      "/patient/trashed",
      {
        params,
      },
    );
    return response.data;
  } catch (error) {
    throw error;
  }
};
