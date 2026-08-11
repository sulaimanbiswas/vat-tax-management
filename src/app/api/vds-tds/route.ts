import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { vdsTdsFilterableFields } from "@/modules/vds-tds/vds-tds.constants";
import vdsTdsServices from "@/modules/vds-tds/vds-tds.service";
import { createVdsTdsZodSchema } from "@/modules/vds-tds/vds-tds.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = withActivityLog(
  "CREATE_VDS_TDS",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.CREATE_VDS_TDS]);
    await dbConnect();

    const body = await request.json();

    const currentUserId = request.headers.get("x-user-id") || "";
    body.createdBy = currentUserId;

    const validatedData = await createVdsTdsZodSchema.parseAsync(body);

    const result = await vdsTdsServices.createVdsTds(validatedData);

    return sendResponse({
      statusCode: 201,
      success: true,
      message: "VDS/TDS Assessment created successfully",
      data: result.data,
    });
  }),
);

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ALL_VDS_TDS,
    PERMISSIONS.READ_OWN_VDS_TDS,
  ]);
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(searchParams, vdsTdsFilterableFields);
  const paginationOptions = pick(searchParams, paginationFields);

  const currentUserId = request.headers.get("x-user-id") || "";

  const hasReadAllPermission = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_VDS_TDS],
    false,
  );

  if (!hasReadAllPermission) {
    filters.createdBy = currentUserId;
  }

  const result = await vdsTdsServices.getAllVdsTds(filters, paginationOptions);

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "VDS/TDS retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});
