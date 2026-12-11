import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreateLoginHistoryPayload,
  ILoginHistory,
  ILoginHistoryFilters,
} from "./login-history.interface";
import LoginHistory from "./login-history.model";
import { ApiError } from "next/dist/server/api-utils";
import { calculatePagination } from "@/helpers/paginationHelper";
import {
  loginHistoryDefaultPopulateFields,
  loginHistoryDefaultSelectFields,
  loginHistorySearchableFields,
} from "./login-history.constants";
import { SortOrder } from "mongoose";

const createLoginHistory = async (
  payload: ICreateLoginHistoryPayload,
): Promise<IGenericResponse<ILoginHistory>> => {
  const result = await LoginHistory.create(payload);

  if (!result) {
    throw new ApiError(400, "Failed to create loginHistory");
  }

  return {
    data: result,
  };
};

const getAllLoginHistories = async (
  filter?: ILoginHistoryFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<ILoginHistory[]>> => {
  const { searchTerm, startDate, endDate, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      $or: loginHistorySearchableFields.map((field) => ({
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

  const result = await LoginHistory.find(whereConditions)
    .populate(loginHistoryDefaultPopulateFields)
    .select(loginHistoryDefaultSelectFields.join(" "))
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve loginHistories");
  }

  const total = await LoginHistory.countDocuments({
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

const getLoginHistoryById = async (
  id: string,
  userId?: string,
): Promise<IGenericResponse<ILoginHistory>> => {
  const result = await LoginHistory.findOne({
    _id: id,
    ...(userId === undefined ? {} : { userId }),
  })
    .populate(loginHistoryDefaultPopulateFields)
    .select(loginHistoryDefaultSelectFields.join(" "))
    .lean();

  if (!result) {
    throw new ApiError(404, "LoginHistory not found");
  }

  return {
    data: result,
  };
};

const updateLoginHistoryById = async (
  id: string,
  payload: Partial<ILoginHistory>,
): Promise<IGenericResponse<ILoginHistory>> => {
  const result = await LoginHistory.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate(loginHistoryDefaultPopulateFields)
    .select(loginHistoryDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "LoginHistory not found");
  }

  return {
    data: result,
  };
};

const loginHistoryServices = {
  createLoginHistory,
  getAllLoginHistories,
  getLoginHistoryById,
  updateLoginHistoryById,
};

export default loginHistoryServices;
