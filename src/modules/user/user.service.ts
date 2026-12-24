import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreateUserPayload,
  IEditUserPayload,
  IUser,
  IUserFilters,
} from "./user.interface";
import User from "./user.model";
import { ApiError } from "@/errors/api-error";
import { calculatePagination, literalSearch } from "@/helpers/paginationHelper";
import {
  userDefaultPopulateFields,
  userDefaultSelectFields,
  userSearchableFields,
  userSessionFields,
  userVerificationFields,
} from "./user.constants";
import { SortOrder } from "mongoose";

const createUser = async (
  payload: ICreateUserPayload,
): Promise<IGenericResponse<IUser>> => {
  const result = await User.create(payload);

  if (!result) {
    throw new ApiError(400, "Failed to create user");
  }

  return getUserById(String(result._id));
};

const getAllUsers = async (
  filter?: IUserFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IUser[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: any[] = [];

  if (searchTerm) {
    andConditions.push({
      $or: userSearchableFields.map((field) => ({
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

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  } else {
    sortConditions["createdAt"] = "desc";
  }

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const result = await User.find(whereConditions)
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" "))
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve users");
  }

  const total = await User.countDocuments({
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

const getUserByIdentifier = async (identifier: string) => {
  const result = await User.findOne({
    $or: [
      { email: identifier.toLowerCase() },
      { username: identifier.toLowerCase() },
      { phone: identifier },
    ],
  })
    .populate(userDefaultPopulateFields)
    .select("+password " + userDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "User not found");
  }

  if (result.isDeleted) {
    throw new ApiError(403, "User account is deleted");
  }

  if (result.status !== "active") {
    switch (result.status) {
      case "suspended":
        throw new ApiError(403, "User account is suspended");
      case "terminated":
        throw new ApiError(403, "User account is terminated");
      case "resigned":
        throw new ApiError(403, "User account is resigned");
      case "onLeave":
        throw new ApiError(403, "User account is currently on leave");
      case "retired":
        throw new ApiError(403, "User account is retired");
      case "inactive":
        throw new ApiError(403, "User account is not active");
      default:
        throw new ApiError(403, "Access denied due to account status");
    }
  }

  return result;
};

const getUserById = async (id: string): Promise<IGenericResponse<IUser>> => {
  const result = await User.findById(id)
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "User not found");
  }

  return {
    data: result,
  };
};

const getUserByUsername = async (
  username: string,
): Promise<IGenericResponse<IUser>> => {
  const result = await User.findOne({ username })
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "User not found");
  }

  return {
    data: result,
  };
};

const updateUserById = async (
  id: string,
  payload: IEditUserPayload,
): Promise<IGenericResponse<IUser>> => {
  const result = await User.findByIdAndUpdate(
    id,
    {
      $set: payload,
      ...((payload.status && payload.status !== "active") ||
      payload.type ||
      payload.role
        ? {
            $unset: { ...userSessionFields, ...userVerificationFields },
          }
        : {}),
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "User not found");
  }

  return {
    data: result,
  };
};

const softDelete = async (
  id: string,
  updatedBy?: string,
): Promise<IGenericResponse<IUser>> => {
  const exitingUser = await User.findById(id);

  if (!exitingUser) {
    throw new ApiError(404, "User not found");
  }

  if (exitingUser._id.equals(updatedBy)) {
    throw new ApiError(400, "You cannot delete your own account");
  }

  const result = await User.findByIdAndUpdate(
    id,
    {
      $set: { isDeleted: true, deletedBy: updatedBy || null },
      $unset: { ...userSessionFields, ...userVerificationFields },
    },
    { returnDocument: "after", runValidators: true },
  )
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to delete user");
  }

  return {
    data: result,
  };
};

const getTrashedUsers = async (
  filter?: IUserFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IUser[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: Record<string, unknown>[] = [{ isDeleted: true }];

  if (searchTerm) {
    andConditions.push({
      $or: userSearchableFields.map((field) => ({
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

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  } else {
    sortConditions["updatedAt"] = "desc";
  }

  const whereConditions = { $and: andConditions };

  const result = await User.find(whereConditions)
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve trashed Users");
  }

  const total = await User.countDocuments(whereConditions).setOptions({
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

const restoreUser = async (
  id: string,
  updatedBy?: string,
): Promise<IGenericResponse<IUser>> => {
  const exitingUser = await User.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!exitingUser) {
    throw new ApiError(404, "User not found");
  }

  const result = await User.findByIdAndUpdate(
    id,
    { isDeleted: false, updatedBy: updatedBy || null },
    { returnDocument: "after", runValidators: true },
  )
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true });

  delete result?.deletedBy;

  if (!result) {
    throw new ApiError(404, "Failed to restore user");
  }

  return {
    data: result,
  };
};

const deleteUser = async (id: string): Promise<IGenericResponse<IUser>> => {
  const exitingUser = await User.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!exitingUser) {
    throw new ApiError(404, "User not found");
  }

  const result = await User.findByIdAndDelete(id)
    .populate(userDefaultPopulateFields)
    .select(userDefaultSelectFields.join(" "))
    .setOptions({
      skipIsDeleted: true,
    });

  if (!result) {
    throw new ApiError(404, "Failed to delete user");
  }

  return {
    data: result,
  };
};

const userServices = {
  createUser,
  getAllUsers,
  getTrashedUsers,
  getUserByIdentifier,
  getUserById,
  getUserByUsername,
  updateUserById,
  softDelete,
  restoreUser,
  deleteUser,
};

export default userServices;
