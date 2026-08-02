import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { vatCodeFilterableFields } from "@/modules/vat-code/vat-code.constants";
import vatCodeServices from "@/modules/vat-code/vat-code.service";
import { createVatCodeZodSchema } from "@/modules/vat-code/vat-code.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = withActivityLog(
  "CREATE_VAT_CODE",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.CREATE_VAT_CODE]);
    await dbConnect();

    const body = await request.json();

    const currentUserId = request.headers.get("x-user-id") || "";
    body.createdBy = currentUserId;

    const validatedData = await createVatCodeZodSchema.parseAsync(body);

    const result = await vatCodeServices.createVatCode(validatedData);

    return sendResponse({
      statusCode: 201,
      success: true,
      message: "Vat code created successfully",
      data: result.data,
    });
  }),
);

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [PERMISSIONS.READ_VAT_CODE]);
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(searchParams, vatCodeFilterableFields);
  const paginationOptions = pick(searchParams, paginationFields);

  const currentUserId = request.headers.get("x-user-id") || "";

  const hasReadAllPermission = checkPermission(
    request,
    [PERMISSIONS.READ_VAT_CODE],
    false,
  );

  if (!hasReadAllPermission) {
    filters.createdBy = currentUserId;
  }

  const result = await vatCodeServices.getAllVatCodes(
    filters,
    paginationOptions,
  );

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Vat codes retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});
