import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreatePatientPayload,
  IEditPatientPayload,
  IPatient,
  IPatientFilters,
} from "./patient.interface";
import Patient from "./patient.model";
import { ApiError } from "@/errors/api-error";
import { calculatePagination } from "@/helpers/paginationHelper";
import {
  patientDefaultPopulateFields,
  patientDefaultSelectFields,
  patientSearchableFields,
} from "./patient.constants";
import { SortOrder } from "mongoose";

const createPatient = async (
  payload: ICreatePatientPayload,
): Promise<IGenericResponse<IPatient>> => {
  const result = await Patient.create(payload);

  if (!result) {
    throw new ApiError(400, "Failed to create patient");
  }

  const patientObject = result.toObject();

  return {
    data: patientObject,
  };
};

const getAllPatients = async (
  filter?: IPatientFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IPatient[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: any[] = [];

  if (searchTerm) {
    andConditions.push({
      $or: patientSearchableFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  if (Object.keys(filters).length) {
    andConditions.push({
      $and: Object.entries(filters).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  } else {
    sortConditions["createdAt"] = "desc";
  }

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const result = await Patient.find(whereConditions)
    .populate(patientDefaultPopulateFields)
    .select(patientDefaultSelectFields.join(" "))
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve patients");
  }

  const total = await Patient.countDocuments(whereConditions);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const getPatientById = async (
  id: string,
): Promise<IGenericResponse<IPatient>> => {
  const result = await Patient.findById(id)
    .populate(patientDefaultPopulateFields)
    .select(patientDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Patient not found");
  }

  return {
    data: result,
  };
};

const updatePatientById = async (
  id: string,
  payload: IEditPatientPayload,
): Promise<IGenericResponse<IPatient>> => {
  const result = await Patient.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate(patientDefaultPopulateFields)
    .select(patientDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Patient not found");
  }

  return {
    data: result,
  };
};

const softDelete = async (
  id: string,
  updatedBy?: string,
): Promise<IGenericResponse<IPatient>> => {
  const exitingPatient = await Patient.findById(id);

  if (!exitingPatient) {
    throw new ApiError(404, "Patient not found");
  }

  if (exitingPatient._id.equals(updatedBy)) {
    throw new ApiError(400, "You cannot delete your own account");
  }

  const result = await Patient.findByIdAndUpdate(
    id,
    { isDeleted: true, deletedBy: updatedBy || null },
    { returnDocument: "after", runValidators: true },
  )
    .populate(patientDefaultPopulateFields)
    .select(patientDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to delete patient");
  }

  return {
    data: result,
  };
};

const getTrashedPatients = async (
  filter?: IPatientFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IPatient[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: Record<string, unknown>[] = [{ isDeleted: true }];

  if (searchTerm) {
    andConditions.push({
      $or: patientSearchableFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  if (Object.keys(filters).length) {
    andConditions.push({
      $and: Object.entries(filters).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  } else {
    sortConditions["updatedAt"] = "desc";
  }

  const whereConditions = { $and: andConditions };

  const result = await Patient.find(whereConditions)
    .populate(patientDefaultPopulateFields)
    .select(patientDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve trashed Patients");
  }

  const total = await Patient.countDocuments(whereConditions).setOptions({
    skipIsDeleted: true,
  });

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const restorePatient = async (
  id: string,
  updatedBy?: string,
): Promise<IGenericResponse<IPatient>> => {
  const exitingPatient = await Patient.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!exitingPatient) {
    throw new ApiError(404, "Patient not found");
  }

  const result = await Patient.findByIdAndUpdate(
    id,
    { isDeleted: false, updatedBy: updatedBy || null },
    { returnDocument: "after", runValidators: true },
  )
    .populate(patientDefaultPopulateFields)
    .select(patientDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true });

  delete result?.deletedBy;

  if (!result) {
    throw new ApiError(404, "Failed to restore patient");
  }

  return {
    data: result,
  };
};

const deletePatient = async (
  id: string,
): Promise<IGenericResponse<IPatient>> => {
  const exitingPatient = await Patient.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!exitingPatient) {
    throw new ApiError(404, "Patient not found");
  }

  const result = await Patient.findByIdAndDelete(id)
    .populate(patientDefaultPopulateFields)
    .select(patientDefaultSelectFields.join(" "))
    .setOptions({
      skipIsDeleted: true,
    });

  if (!result) {
    throw new ApiError(404, "Failed to delete patient");
  }

  return {
    data: result,
  };
};

const patientServices = {
  createPatient,
  getAllPatients,
  getTrashedPatients,
  getPatientById,
  updatePatientById,
  softDelete,
  restorePatient,
  deletePatient,
};

export default patientServices;
