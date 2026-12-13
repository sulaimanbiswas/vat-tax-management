import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import { ICreateRolePayload, IRole, IRoleFilters } from "./role.interface";
import Role from "./role.model";
import { ApiError } from "@/errors/api-error";
import { calculatePagination, literalSearch } from "@/helpers/paginationHelper";
import {
  roleDefaultPopulateFields,
  roleDefaultSelectFields,
  roleSearchableFields,
} from "./role.constants";
import { SortOrder } from "mongoose";

const createRole = async (
  payload: ICreateRolePayload,
): Promise<IGenericResponse<IRole>> => {
  const result = await Role.create(payload);

  if (!result) {
    throw new ApiError(400, "Failed to create role");
  }

  return {
    data: result,
  };
};

const getAllRoles = async (
  filter?: IRoleFilters,
  pagination?: IPaginationOptions,
  assignablePermissions?: string[],
): Promise<IGenericResponse<IRole[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions = [];

  if (assignablePermissions) {
    andConditions.push({
      status: { $ne: "inactive" as const },
      permissions: { $not: { $elemMatch: { $nin: assignablePermissions } } },
    });
  }

  if (searchTerm) {
    andConditions.push({
      $or: roleSearchableFields.map((field) => ({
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

  const query = Role.find(whereConditions)
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);
  if (assignablePermissions) {
    query.select("name");
  } else {
    query
      .populate(roleDefaultPopulateFields)
      .select(roleDefaultSelectFields.join(" "));
  }
  const result = await query.lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve roles");
  }

  const total = await Role.countDocuments({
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

const getRoleById = async (
  id: string,
  includeTrashed = false,
): Promise<IGenericResponse<IRole>> => {
  const result = await Role.findById(id)
    .setOptions({ skipIsDeleted: includeTrashed })
    .populate(roleDefaultPopulateFields)
    .select(roleDefaultSelectFields.join(" "))
    .lean();

  if (!result) {
    throw new ApiError(404, "Role not found");
  }

  return {
    data: result,
  };
};

const getRoleBySlug = async (
  slug: string,
): Promise<IGenericResponse<IRole>> => {
  const result = await Role.findOne({ slug })
    .populate(roleDefaultPopulateFields)
    .select(roleDefaultSelectFields.join(" "))
    .lean();

  if (!result) {
    throw new ApiError(404, "Role not found");
  }

  return {
    data: result,
  };
};

const updateRoleById = async (
  id: string,
  payload: Partial<IRole>,
): Promise<IGenericResponse<IRole>> => {
  const result = await Role.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate(roleDefaultPopulateFields)
    .select(roleDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Role not found");
  }

  return {
    data: result,
  };
};

const softDelete = async (
  id: string,
  updatedBy?: string,
): Promise<IGenericResponse<IRole>> => {
  const exitingRole = await Role.findById(id);

  if (!exitingRole) {
    throw new ApiError(404, "Role not found");
  }

  if (exitingRole.isDefault) {
    throw new ApiError(400, "Default roles cannot be deleted");
  }

  const result = await Role.findByIdAndUpdate(
    id,
    { isDeleted: true, deletedBy: updatedBy || null },
    { returnDocument: "after", runValidators: true },
  )
    .populate(roleDefaultPopulateFields)
    .select(roleDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to delete role");
  }

  return {
    data: result,
  };
};

const getTrashedRoles = async (
  filter?: IRoleFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IRole[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: Record<string, unknown>[] = [{ isDeleted: true }];

  if (searchTerm) {
    andConditions.push({
      $or: roleSearchableFields.map((field) => ({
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

  const result = await Role.find(whereConditions)
    .populate(roleDefaultPopulateFields)
    .select(roleDefaultSelectFields.join(" "))
    .setOptions({ skipIsDeleted: true })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve trashed roles");
  }

  const total = await Role.countDocuments(whereConditions).setOptions({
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

const restoreRole = async (
  id: string,
  updatedBy?: string,
): Promise<IGenericResponse<IRole>> => {
  const exitingRole = await Role.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!exitingRole) {
    throw new ApiError(404, "Role not found");
  }

  const result = await Role.findByIdAndUpdate(
    id,
    { isDeleted: false, updatedBy: updatedBy || null },
    { returnDocument: "after", runValidators: true },
  )
    .populate(roleDefaultPopulateFields)
    .select(roleDefaultSelectFields.join(" "))
    .setOptions({ skipIsDeleted: true });

  if (!result) {
    throw new ApiError(404, "Failed to restore role");
  }

  return {
    data: result,
  };
};

const deleteRole = async (id: string): Promise<IGenericResponse<IRole>> => {
  const exitingRole = await Role.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!exitingRole) {
    throw new ApiError(404, "Role not found");
  }

  if (exitingRole.isDefault) {
    throw new ApiError(400, "Default roles cannot be deleted");
  }

  const result = await Role.findByIdAndDelete(id)
    .populate(roleDefaultPopulateFields)
    .select(roleDefaultSelectFields.join(" "))
    .setOptions({
      skipIsDeleted: true,
    });

  if (!result) {
    throw new ApiError(404, "Failed to delete role");
  }

  return {
    data: result,
  };
};

const roleServices = {
  createRole,
  getAllRoles,
  getTrashedRoles,
  getRoleById,
  getRoleBySlug,
  updateRoleById,
  softDelete,
  restoreRole,
  deleteRole,
};

export default roleServices;
