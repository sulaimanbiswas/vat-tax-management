import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreateActivityLogPayload,
  IActivityLog,
  IActivityLogFilters,
} from "./activity-log.interface";
import ActivityLog from "./activity-log.model";
import { ApiError } from "next/dist/server/api-utils";
import { calculatePagination, literalSearch } from "@/helpers/paginationHelper";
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
  const { searchTerm, startDate, endDate, action, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      $or: activityLogSearchableFields.map((field) => ({
        [field]: { $regex: literalSearch(searchTerm), $options: "i" },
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

  if (action) {
    const escapedAction = action.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    andConditions.push({
      action: { $regex: `^${escapedAction}(?:_|$)`, $options: "i" },
    });
  }

  const createdAtRange: { $gte?: Date; $lte?: Date } = {};

  if (startDate) {
    const parsedStartDate = new Date(startDate);
    if (!Number.isNaN(parsedStartDate.getTime())) {
      createdAtRange.$gte = parsedStartDate;
    }
  }

  if (endDate) {
    const parsedEndDate = new Date(endDate);
    if (!Number.isNaN(parsedEndDate.getTime())) {
      createdAtRange.$lte = parsedEndDate;
    }
  }

  if (Object.keys(createdAtRange).length) {
    andConditions.push({ createdAt: createdAtRange });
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
  userId?: string,
): Promise<IGenericResponse<IActivityLog>> => {
  const result = await ActivityLog.findOne({
    _id: id,
    ...(userId === undefined ? {} : { userId }),
  })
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
