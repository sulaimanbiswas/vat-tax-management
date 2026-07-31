import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { supplierFilterableFields } from "@/modules/supplier/supplier.constants";
import supplierServices from "@/modules/supplier/supplier.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = withActivityLog(
  "READ_TRASHED_SUPPLIER",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.READ_TRASHED_SUPPLIER]);
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;

    const filters = pick(searchParams, supplierFilterableFields);

    const paginationOptions = pick(searchParams, paginationFields);

    const result = await supplierServices.getTrashedSuppliers(
      filters,
      paginationOptions,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Suppliers retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  }),
);
