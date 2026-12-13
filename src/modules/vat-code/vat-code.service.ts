import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreateVatCodePayload,
  IEditVatCodePayload,
  IVatCode,
  IVatCodeFilters,
} from "./vat-code.interface";
import VatCode from "./vat-code.model";
import { ApiError } from "@/errors/api-error";
import { calculatePagination, literalSearch } from "@/helpers/paginationHelper";
import {
  vatCodeDefaultPopulateFields,
  vatCodeDefaultSelectFields,
  vatCodeSearchableFields,
} from "./vat-code.constants";
import { SortOrder } from "mongoose";

const createVatCode = async (
  payload: ICreateVatCodePayload,
): Promise<IGenericResponse<IVatCode>> => {
  const result = await VatCode.create(payload);

  if (!result) {
    throw new ApiError(400, "Failed to create vatCode");
  }

  const vatCodeObject = result.toObject();

  return {
    data: vatCodeObject,
  };
};

const getAllVatCodes = async (
  filter?: IVatCodeFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IVatCode[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: any[] = [];

  // Searching
  if (searchTerm) {
    andConditions.push({
      $or: vatCodeSearchableFields.map((field) => ({
        [field]: { $regex: literalSearch(searchTerm), $options: "i" },
      })),
    });
  }

  // Filtering
  if (Object.keys(filters).length) {
    andConditions.push({
      $and: Object.entries(filters).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  // Sorting
  const sortConditions: { [key: string]: SortOrder } = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  } else {
    sortConditions["createdAt"] = "desc";
  }

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  // Database Query
  const result = await VatCode.find(whereConditions)
    .populate(vatCodeDefaultPopulateFields)
    .select(vatCodeDefaultSelectFields.join(" "))
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve vatCodes");
  }

  const total = await VatCode.countDocuments({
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

const getVatCodeById = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVatCode>> => {
  const result = await VatCode.findById(id)
    .populate(vatCodeDefaultPopulateFields)
    .select(vatCodeDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "VatCode not found");
  }

  if (!hasReadAllPermission) {
    const creatorId =
      result.createdBy?._id?.toString() || result.createdBy?.toString();

    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only view your own created vatCodes.",
      );
    }
  }

  return {
    data: result,
  };
};

const updateVatCodeById = async (
  id: string,
  payload: IEditVatCodePayload,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVatCode>> => {
  const existingVatCode = await VatCode.findById(id);

  if (!existingVatCode) {
    throw new ApiError(404, "VatCode not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVatCode.createdBy?.toString();

    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only update your own created vatCodes.",
      );
    }
  }

  const result = await VatCode.findByIdAndUpdate(id, payload, {
    returnDocument: "after",
    runValidators: true,
  })
    .populate(vatCodeDefaultPopulateFields)
    .select(vatCodeDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to update vatCode");
  }

  return {
    data: result,
  };
};

const softDelete = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVatCode>> => {
  const existingVatCode = await VatCode.findById(id);

  if (!existingVatCode) {
    throw new ApiError(404, "VatCode not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVatCode.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only delete your own created vatCodes.",
      );
    }
  }

  const result = await VatCode.findByIdAndUpdate(
    id,
    { isDeleted: true, deletedBy: currentUserId, status: "inactive" },
    { returnDocument: "after", runValidators: true },
  )
    .populate(vatCodeDefaultPopulateFields)
    .select(vatCodeDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to delete vatCode");
  }

  return {
    data: result,
  };
};

const restoreVatCode = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVatCode>> => {
  const existingVatCode = await VatCode.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!existingVatCode) {
    throw new ApiError(404, "VatCode not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVatCode.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only restore your own created vatCodes.",
      );
    }
  }

  const result = await VatCode.findByIdAndUpdate(
    id,
    { isDeleted: false, updatedBy: currentUserId, status: "active" },
    { returnDocument: "after", runValidators: true },
  )
    .populate(vatCodeDefaultPopulateFields)
    .select(vatCodeDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true });

  if (result) {
    result.deletedBy = undefined;
  }

  return {
    data: result as IVatCode,
  };
};

const getTrashedVatCodes = async (
  filter?: IVatCodeFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IVatCode[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: Record<string, unknown>[] = [{ isDeleted: true }];

  if (searchTerm) {
    andConditions.push({
      $or: vatCodeSearchableFields.map((field) => ({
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

  const result = await VatCode.find(whereConditions)
    .populate(vatCodeDefaultPopulateFields)
    .select(vatCodeDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve trashed vatCodes");
  }

  const total = await VatCode.countDocuments(whereConditions).setOptions({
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

const deleteVatCode = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVatCode>> => {
  const existingVatCode = await VatCode.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!existingVatCode) {
    throw new ApiError(404, "VatCode not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVatCode.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only permanently delete your own created vatCodes.",
      );
    }
  }

  const result = await VatCode.findByIdAndDelete(id)
    .populate(vatCodeDefaultPopulateFields)
    .select(vatCodeDefaultSelectFields.join(" "))
    .setOptions({
      skipIsDeleted: true,
    });

  return {
    data: result as IVatCode,
  };
};

const vatCodeServices = {
  createVatCode,
  getAllVatCodes,
  getTrashedVatCodes,
  getVatCodeById,
  updateVatCodeById,
  softDelete,
  restoreVatCode,
  deleteVatCode,
};

export default vatCodeServices;
