import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { activityLogFilterableFields } from "@/modules/activity-log/activity-log.constants";
import activityLogServices from "@/modules/activity-log/activity-log.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  checkPermission(request, [
    PERMISSIONS.READ_ALL_ACTIVITY_LOG,
    PERMISSIONS.READ_OWN_ACTIVITY_LOG,
  ]);

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(searchParams, activityLogFilterableFields);

  const paginationOptions = pick(searchParams, paginationFields);

  const finalFilters = { ...filters };

  const userPermissions =
    request.headers.get("x-user-permissions")?.split(",") || [];
  const userId = request.headers.get("x-user-id") || "";

  if (!userPermissions.includes(PERMISSIONS.READ_ALL_ACTIVITY_LOG)) {
    finalFilters.userId = userId;
  }

  const result = await activityLogServices.getAllActivityLogs(
    finalFilters,
    paginationOptions,
  );

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Activity logs retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});
