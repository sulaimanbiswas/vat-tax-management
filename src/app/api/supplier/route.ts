import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { supplierFilterableFields } from "@/modules/supplier/supplier.constants";
import supplierServices from "@/modules/supplier/supplier.service";
import { createSupplierZodSchema } from "@/modules/supplier/supplier.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = withActivityLog(
  "CREATE_SUPPLIER",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.CREATE_SUPPLIER]);
    await dbConnect();

    const body = await request.json();

    const currentUserId = request.headers.get("x-user-id") || "";
    body.createdBy = currentUserId;

    const validatedData = await createSupplierZodSchema.parseAsync(body);

    const result = await supplierServices.createSupplier(validatedData);

    return sendResponse({
      statusCode: 201,
      success: true,
      message: "Supplier created successfully",
      data: result.data,
    });
  }),
);

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ALL_SUPPLIER,
    PERMISSIONS.READ_OWN_SUPPLIER,
  ]);
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(searchParams, supplierFilterableFields);
  const paginationOptions = pick(searchParams, paginationFields);

  const currentUserId = request.headers.get("x-user-id") || "";

  const hasReadAllPermission = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_SUPPLIER],
    false,
  );

  if (!hasReadAllPermission) {
    filters.createdBy = currentUserId;
  }

  const result = await supplierServices.getAllSuppliers(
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
});
