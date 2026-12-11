import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import PermissionService from "@/modules/role/permission.services";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ROLE,
    PERMISSIONS.CREATE_ROLE,
    PERMISSIONS.UPDATE_ROLE,
  ]);
  await dbConnect();

  const result = PermissionService.getAllPermissions().filter((permission) =>
    checkPermission(request, [permission], false),
  );

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Permissions retrieved successfully",
    data: result,
  });
});
