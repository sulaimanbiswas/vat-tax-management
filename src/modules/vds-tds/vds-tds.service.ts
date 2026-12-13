import { IGenericResponse, IPaginationOptions } from "@/interface/response";
import {
  ICreateVdsTdsPayload,
  IEditVdsTdsPayload,
  IVdsTds,
  IVdsTdsFilters,
} from "./vds-tds.interface";
import VdsTds from "./vds-tds.model";
import Challan from "@/modules/challan/challan.model";
import Supplier from "@/modules/supplier/supplier.model";
import { ApiError } from "@/errors/api-error";
import { calculatePagination, literalSearch } from "@/helpers/paginationHelper";
import {
  mushakReportDefaultSelectFields,
  vdsTdsDefaultPopulateFields,
  vdsTdsDefaultSelectFields,
  vdsTdsSearchableFields,
} from "./vds-tds.constants";
import { SortOrder } from "mongoose";
import { createDateInTimezone } from "@/helpers/date-time";
import { getEffectiveTaxRate } from "./vds-tds-calculation";

const calculateVdsTds = (
  payload: ICreateVdsTdsPayload | IEditVdsTdsPayload,
) => {
  const invoiceAmount = payload.invoiceAmount || 0;
  const vatRate = payload.vatRate || 0;
  const taxRate = payload.taxRate || 0;
  const isIncludedInVat = payload.isIncludedInVat || false;
  const isMfgStd = payload.isMfgStd || false;

  const vRate = vatRate / 100;
  const tRate = taxRate / 100;

  let vdsAmount = 0;
  let tdsAmount = 0;
  let netPayableAmount = invoiceAmount;

  if (isIncludedInVat) {
    vdsAmount = (invoiceAmount / (1 + vRate)) * vRate;
  } else {
    vdsAmount = invoiceAmount * vRate;
  }

  if (isIncludedInVat) {
    tdsAmount = (invoiceAmount - vdsAmount) * tRate;
  } else {
    tdsAmount = invoiceAmount * tRate;
  }

  if (isMfgStd) {
    netPayableAmount = invoiceAmount - tdsAmount;
  } else {
    if (isIncludedInVat) {
      netPayableAmount = invoiceAmount - vdsAmount - tdsAmount;
    } else {
      netPayableAmount = invoiceAmount - tdsAmount;
    }
  }

  return {
    vdsAmount: Number(vdsAmount.toFixed(2)),
    tdsAmount: Number(tdsAmount.toFixed(2)),
    netPayableAmount: Number(netPayableAmount.toFixed(2)),
  };
};

const createVdsTds = async (
  payload: ICreateVdsTdsPayload,
): Promise<IGenericResponse<IVdsTds>> => {
  const supplier = await Supplier.findById(payload.supplierId)
    .select("psrSubmitted")
    .lean();

  if (!supplier) {
    throw new ApiError(404, "Supplier not found");
  }

  const taxRate = getEffectiveTaxRate(
    payload.taxRate ?? 0,
    !supplier.psrSubmitted,
  );
  const calculatedAmounts = calculateVdsTds({ ...payload, taxRate });

  const result = await VdsTds.create({
    ...payload,
    taxRate,
    ...calculatedAmounts,
  });

  if (!result) {
    throw new ApiError(400, "Failed to create VDS/TDS Assessment");
  }

  const vdsTdsObject = result.toObject();

  return {
    data: vdsTdsObject,
  };
};

const getAllVdsTds = async (
  filter?: IVdsTdsFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IVdsTds[]>> => {
  const { searchTerm, startFrom, endTo, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: any[] = [];

  // Searching
  if (searchTerm) {
    andConditions.push({
      $or: vdsTdsSearchableFields.map((field) => ({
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

  if (startFrom && endTo) {
    const dateCondition: { $gte?: Date; $lte?: Date } = {};

    if (startFrom) {
      dateCondition.$gte = createDateInTimezone(startFrom);
    }

    if (endTo) {
      dateCondition.$lte = createDateInTimezone(endTo, true);
    }

    andConditions.push({
      invoiceDate: dateCondition,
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
  const result = await VdsTds.find(whereConditions)
    .populate(vdsTdsDefaultPopulateFields)
    .select(vdsTdsDefaultSelectFields.join(" "))
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve VDS/TDS records");
  }

  const linkedChallans = result.length
    ? await Challan.find({
        "records.sourceRecordId": { $in: result.map((record) => record._id) },
      })
        .select("taxType records.sourceRecordId")
        .lean()
    : [];
  const vdsLinked = new Set<string>();
  const tdsLinked = new Set<string>();
  for (const challan of linkedChallans) {
    const linked = challan.taxType === "vds" ? vdsLinked : tdsLinked;
    for (const row of challan.records) linked.add(String(row.sourceRecordId));
  }
  for (const record of result) {
    record.vdsChallanCreated = vdsLinked.has(String(record._id));
    record.tdsChallanCreated = tdsLinked.has(String(record._id));
  }
  const total = await VdsTds.countDocuments(whereConditions);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data: result,
  };
};

const getVdsTdsById = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVdsTds>> => {
  const result = await VdsTds.findById(id)
    .populate(vdsTdsDefaultPopulateFields)
    .select(vdsTdsDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "VdsTds not found");
  }

  if (!hasReadAllPermission) {
    const creatorId =
      result.createdBy?._id?.toString() || result.createdBy?.toString();

    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only view your own created VDS/TDS records.",
      );
    }
  }

  return {
    data: result,
  };
};

const updateVdsTdsById = async (
  id: string,
  payload: IEditVdsTdsPayload,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVdsTds>> => {
  const existingVdsTds = await VdsTds.findById(id);

  if (!existingVdsTds) {
    throw new ApiError(404, "VdsTds not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVdsTds.createdBy?.toString();

    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only update your own created VDS/TDS records.",
      );
    }
  }

  if (
    payload.invoiceAmount !== undefined ||
    payload.vatRate !== undefined ||
    payload.taxRate !== undefined ||
    payload.isIncludedInVat !== undefined ||
    payload.isMfgStd !== undefined
  ) {
    const mergedDataForCalc = { ...existingVdsTds.toObject(), ...payload };
    const calculatedAmounts = calculateVdsTds(
      mergedDataForCalc as IEditVdsTdsPayload,
    );
    payload.vdsAmount = calculatedAmounts.vdsAmount;
    payload.tdsAmount = calculatedAmounts.tdsAmount;
    payload.netPayableAmount = calculatedAmounts.netPayableAmount;
  }

  payload.updatedBy = currentUserId;

  if (existingVdsTds.challanLocked)
    throw new ApiError(
      409,
      "This assessment is linked to a deposited challan and cannot be edited",
    );
  const result = await VdsTds.findOneAndUpdate(
    { _id: id, challanLocked: { $ne: true } },
    payload,
    {
      returnDocument: "after",
      runValidators: true,
    },
  )
    .populate(vdsTdsDefaultPopulateFields)
    .select(vdsTdsDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(
      409,
      "Assessment changed or is linked to a challan; reload before editing",
    );
  }

  return {
    data: result,
  };
};

const softDelete = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVdsTds>> => {
  const existingVdsTds = await VdsTds.findById(id);

  if (!existingVdsTds) {
    throw new ApiError(404, "VdsTds not found");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVdsTds.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only delete your own created VDS/TDS records.",
      );
    }
  }

  if (existingVdsTds.challanLocked)
    throw new ApiError(
      409,
      "This assessment is linked to a deposited challan and cannot be deleted",
    );
  const result = await VdsTds.findOneAndUpdate(
    { _id: id, challanLocked: { $ne: true } },
    { isDeleted: true, deletedBy: currentUserId, updatedBy: currentUserId },
    { returnDocument: "after", runValidators: true },
  )
    .populate(vdsTdsDefaultPopulateFields)
    .select(vdsTdsDefaultSelectFields.join(" "));

  if (!result) {
    throw new ApiError(404, "Failed to delete VDS/TDS record");
  }

  return {
    data: result,
  };
};

const restoreVdsTds = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVdsTds>> => {
  const existingVdsTds = await VdsTds.findById(id)
    .select("+isDeleted")
    .setOptions({
      skipIsDeleted: true,
    });

  if (!existingVdsTds) {
    throw new ApiError(404, "VDS/TDS Assessment not found");
  }

  if (!existingVdsTds.isDeleted) {
    throw new ApiError(400, "Only deleted VDS/TDS records can be restored");
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVdsTds.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only restore your own created VDS/TDS records.",
      );
    }
  }

  const result = await VdsTds.findByIdAndUpdate(
    id,
    { isDeleted: false, updatedBy: currentUserId },
    { returnDocument: "after", runValidators: true },
  )
    .populate(vdsTdsDefaultPopulateFields)
    .select(vdsTdsDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true });

  if (result) {
    result.deletedBy = undefined;
  }

  return {
    data: result as IVdsTds,
  };
};

const getTrashedVdsTds = async (
  filter?: IVdsTdsFilters,
  pagination?: IPaginationOptions,
): Promise<IGenericResponse<IVdsTds[]>> => {
  const { searchTerm, ...filters } = filter || {};
  const { page, skip, limit, sortBy, sortOrder } = calculatePagination(
    pagination || {},
  );

  const andConditions: Record<string, unknown>[] = [{ isDeleted: true }];

  if (searchTerm) {
    andConditions.push({
      $or: vdsTdsSearchableFields.map((field) => ({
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

  const result = await VdsTds.find(whereConditions)
    .populate(vdsTdsDefaultPopulateFields)
    .select(vdsTdsDefaultSelectFields.join(" ") + " deletedBy")
    .setOptions({ skipIsDeleted: true })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve trashed VDS/TDS records");
  }

  const total = await VdsTds.countDocuments(whereConditions).setOptions({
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

const deleteVdsTds = async (
  id: string,
  currentUserId: string,
  hasReadAllPermission: boolean,
): Promise<IGenericResponse<IVdsTds>> => {
  const existingVdsTds = await VdsTds.findById(id)
    .select("+isDeleted")
    .setOptions({
      skipIsDeleted: true,
    });

  if (!existingVdsTds) {
    throw new ApiError(404, "VDS/TDS Assessment not found");
  }

  if (!existingVdsTds.isDeleted) {
    throw new ApiError(
      400,
      "Move the VDS/TDS record to trash before permanently deleting it",
    );
  }

  if (!hasReadAllPermission) {
    const creatorId = existingVdsTds.createdBy?.toString();
    if (creatorId !== currentUserId) {
      throw new ApiError(
        403,
        "Access denied! You can only permanently delete your own created VDS/TDS records.",
      );
    }
  }

  if (existingVdsTds.challanLocked)
    throw new ApiError(
      409,
      "This assessment is linked to a deposited challan and cannot be deleted",
    );
  const result = await VdsTds.findOneAndDelete({
    _id: id,
    challanLocked: { $ne: true },
  })
    .populate(vdsTdsDefaultPopulateFields)
    .select(vdsTdsDefaultSelectFields.join(" "))
    .setOptions({
      skipIsDeleted: true,
    });

  return {
    data: result as IVdsTds,
  };
};

const getMushakReport = async (
  filter: IVdsTdsFilters & { startFrom?: string; endTo?: string },
): Promise<IGenericResponse<IVdsTds[]>> => {
  const { startFrom, endTo, searchTerm, ...filters } = filter || {};

  const andConditions: any[] = [
    { isDeleted: { $ne: true } },
    { isMfgStd: { $ne: true } },
    { vatRate: { $gt: 0 } },
    { isIncludedInVat: true },
  ];

  if (searchTerm) {
    andConditions.push({
      $or: vdsTdsSearchableFields.map((field) => ({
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

  if (startFrom && endTo) {
    const dateCondition: { $gte?: Date; $lte?: Date } = {};

    if (startFrom) {
      dateCondition.$gte = createDateInTimezone(startFrom);
    }

    if (endTo) {
      dateCondition.$lte = createDateInTimezone(endTo, true);
    }

    andConditions.push({ invoiceDate: dateCondition });
  }

  const whereConditions =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const result = await VdsTds.find(whereConditions)
    .select(mushakReportDefaultSelectFields.join(" "))
    .sort({ invoiceDate: "asc" })
    .lean();

  if (!result) {
    throw new ApiError(404, "Failed to retrieve report data");
  }

  return {
    data: result as unknown as IVdsTds[],
  };
};

const vdsTdsServices = {
  createVdsTds,
  getAllVdsTds,
  getTrashedVdsTds,
  getVdsTdsById,
  updateVdsTdsById,
  softDelete,
  restoreVdsTds,
  deleteVdsTds,
  getMushakReport,
};

export default vdsTdsServices;
