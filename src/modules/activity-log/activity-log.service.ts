import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreateActivityLogPayload,
  IActivityLog,
  IActivityLogFilters,
} from "./activity-log.interface";
import ActivityLog from "./activity-log.model";
import { ApiError } from "next/dist/server/api-utils";
import { calculatePagination } from "@/helpers/paginationHelper";
import {
  activityLogDefaultPopulateFields,
  activityLogDefaultSelectFields,
  activityLogSearchableFields,
} from "./activity-log.constants";
import { SortOrder } from "mongoose";

const createActivityLog = async (
  payload: ICreateActivityLogPayload,
): Promise<IGenericResponse<IActivityLog>> => {
  const result = await ActivityLog.create(payload);

  if (!result) {
    throw new ApiError(400, "Failed to create activityLog");
  }

  return {
    data: result,
  };
};

const getAllActivityLogs = async (
  filter?: IActivityLogFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IActivityLog[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      $or: activityLogSearchableFields.map((field) => ({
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

  const result = await ActivityLog.find(whereConditions)
    .populate(activityLogDefaultPopulateFields)
    .select(activityLogDefaultSelectFields.join(" "))
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve activityLogs");
  }

  const total = await ActivityLog.countDocuments({
    $and: [
      whereConditions,
      {
        isDeleted: {
          $ne: true,
        },
      },
    ],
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

const getActivityLogById = async (
  id: string,
): Promise<IGenericResponse<IActivityLog>> => {
  const result = await ActivityLog.findById(id)
    .populate(activityLogDefaultPopulateFields)
    .select(activityLogDefaultSelectFields.join(" "))
    .lean();

  if (!result) {
    throw new ApiError(404, "ActivityLog not found");
  }

  return {
    data: result,
  };
};

const activityLogServices = {
  createActivityLog,
  getAllActivityLogs,
  getActivityLogById,
};

export default activityLogServices;
