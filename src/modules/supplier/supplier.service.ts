import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreateSupplierPayload,
  IEditSupplierPayload,
  IPsrResetBatch,
  IPsrResetResult,
  ISupplier,
  ISupplierFilters,
} from "./supplier.interface";
import Supplier from "./supplier.model";
import { ApiError } from "@/errors/api-error";
import { calculatePagination, literalSearch } from "@/helpers/paginationHelper";
import {
  supplierDefaultPopulateFields,
  supplierDefaultSelectFields,
  supplierSearchableFields,
} from "./supplier.constants";
import { SortOrder } from "mongoose";
import { getCurrentPsrFinancialYear } from "./supplier-psr";
import { randomUUID } from "node:crypto";
import { addMonths } from "date-fns";
import { TZDate } from "react-day-picker";

const createSupplier = async (
  payload: ICreateSupplierPayload,
): Promise<IGenericResponse<ISupplier>> => {
  const result = await Supplier.create(payload);

  if (!result) {
    throw new ApiError(400, "Failed to create supplier");
  }

  const supplierObject = result.toObject();

  return {
    data: supplierObject,
  };
};

const getAllSuppliers = async (
  filter?: ISupplierFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<ISupplier[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: any[] = [];

  // Searching
  if (searchTerm) {
    andConditions.push({
      $or: supplierSearchableFields.map((field) => ({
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
  const result = await Supplier.find(whereConditions)
    .populate(supplierDefaultPopulateFields)
    .select(supplierDefaultSelectFields.join(" "))
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve suppliers");
  }

  const total = await Supplier.countDocuments({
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

const getSupplierById = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<ISupplier>> => {
  const result = await Supplier.findById(id)
    .populate(supplierDefaultPopulateFields)
    .select(supplierDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Supplier not found");
  }

  if (!hasReadAllPermission) {
    const creatorId =
      result.createdBy?._id?.toString() || result.createdBy?.toString();

    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only view your own created suppliers.",
      );
    }
  }

  return {
    data: result,
  };
};

const updateSupplierById = async (
  id: string,
  payload: IEditSupplierPayload,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<ISupplier>> => {
  const existingSupplier = await Supplier.findById(id);

  if (!existingSupplier) {
    throw new ApiError(404, "Supplier not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingSupplier.createdBy?.toString();

    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only update your own created suppliers.",
      );
    }
  }

  const changesPsr =
    Object.hasOwn(payload, "psrSubmitted") ||
    Object.hasOwn(payload, "psrFinancialYear");
  const result = await Supplier.findByIdAndUpdate(
    id,
    {
      $set: payload,
      ...(changesPsr ? { $unset: { psrReset: 1 } } : {}),
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate(supplierDefaultPopulateFields)
    .select(supplierDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to update supplier");
  }

  return {
    data: result,
  };
};

const resetOutdatedPsr = async (
  currentUserId: string,
): Promise<IPsrResetResult> => {
  const resetAt = new Date();
  const financialYear = getCurrentPsrFinancialYear(resetAt);
  const expiresAt = addMonths(new TZDate(resetAt, "Asia/Dhaka"), 1);
  const { modifiedCount } = await Supplier.updateMany(
    {
      isDeleted: { $ne: true },
      psrSubmitted: true,
      psrFinancialYear: { $ne: financialYear },
    },
    {
      $set: {
        psrSubmitted: false,
        updatedBy: currentUserId,
        psrReset: { batchId: randomUUID(), resetAt, expiresAt, financialYear },
      },
    },
  );

  return { financialYear, updatedCount: modifiedCount };
};

const undoablePsr = () => ({
  isDeleted: { $ne: true },
  psrSubmitted: false,
  "psrReset.expiresAt": { $gt: new Date() },
});

const getUndoablePsrResets = () =>
  Supplier.aggregate<IPsrResetBatch>([
    { $match: undoablePsr() },
    {
      $group: {
        _id: "$psrReset.batchId",
        batchId: { $first: "$psrReset.batchId" },
        resetAt: { $first: "$psrReset.resetAt" },
        expiresAt: { $first: "$psrReset.expiresAt" },
        financialYear: { $first: "$psrReset.financialYear" },
        supplierCount: { $sum: 1 },
      },
    },
    { $sort: { resetAt: -1, _id: -1 } },
    { $project: { _id: 0 } },
  ]);

const undoPsrReset = async (batchId: string, currentUserId: string) => {
  const { modifiedCount } = await Supplier.updateMany(
    { ...undoablePsr(), "psrReset.batchId": batchId },
    {
      $set: { psrSubmitted: true, updatedBy: currentUserId },
      $unset: { psrReset: 1 },
    },
  );
  if (!modifiedCount)
    throw new ApiError(
      409,
      "No suppliers from this reset can still be restored.",
    );
  return { restoredCount: modifiedCount };
};

const softDelete = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<ISupplier>> => {
  const existingSupplier = await Supplier.findById(id);

  if (!existingSupplier) {
    throw new ApiError(404, "Supplier not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingSupplier.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only delete your own created suppliers.",
      );
    }
  }

  const result = await Supplier.findByIdAndUpdate(
    id,
    { isDeleted: true, deletedBy: currentUserId, status: "inactive" },
    { returnDocument: "after", runValidators: true },
  )
    .populate(supplierDefaultPopulateFields)
    .select(supplierDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to delete supplier");
  }

  return {
    data: result,
  };
};

const restoreSupplier = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<ISupplier>> => {
  const existingSupplier = await Supplier.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!existingSupplier) {
    throw new ApiError(404, "Supplier not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingSupplier.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only restore your own created suppliers.",
      );
    }
  }

  const result = await Supplier.findByIdAndUpdate(
    id,
    { isDeleted: false, updatedBy: currentUserId, status: "active" },
    { returnDocument: "after", runValidators: true },
  )
    .populate(supplierDefaultPopulateFields)
    .select(supplierDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true });

  if (result) {
    result.deletedBy = undefined;
  }

  return {
    data: result as ISupplier,
  };
};

const getTrashedSuppliers = async (
  filter?: ISupplierFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<ISupplier[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: Record<string, unknown>[] = [{ isDeleted: true }];

  if (searchTerm) {
    andConditions.push({
      $or: supplierSearchableFields.map((field) => ({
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

  const result = await Supplier.find(whereConditions)
    .populate(supplierDefaultPopulateFields)
    .select(supplierDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve trashed suppliers");
  }

  const total = await Supplier.countDocuments(whereConditions).setOptions({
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

const deleteSupplier = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<ISupplier>> => {
  const existingSupplier = await Supplier.findById(id).setOptions({
    skipIsDeleted: true,
  });

  if (!existingSupplier) {
    throw new ApiError(404, "Supplier not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingSupplier.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only permanently delete your own created suppliers.",
      );
    }
  }

  const result = await Supplier.findByIdAndDelete(id)
    .populate(supplierDefaultPopulateFields)
    .select(supplierDefaultSelectFields.join(" "))
    .setOptions({
      skipIsDeleted: true,
    });

  return {
    data: result as ISupplier,
  };
};

const supplierServices = {
  createSupplier,
  getAllSuppliers,
  getTrashedSuppliers,
  getSupplierById,
  updateSupplierById,
  resetOutdatedPsr,
  getUndoablePsrResets,
  undoPsrReset,
  softDelete,
  restoreSupplier,
  deleteSupplier,
};

export default supplierServices;
