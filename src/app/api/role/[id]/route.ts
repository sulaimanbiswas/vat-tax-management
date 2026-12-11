import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import {
  checkDelegatedPermissions,
  checkPermission,
} from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import roleServices from "@/modules/role/role.service";
import RoleValidation from "@/modules/role/role.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();

    checkPermission(request, [PERMISSIONS.READ_ROLE, PERMISSIONS.UPDATE_ROLE]);

    const { id } = await params;

    const result = await roleServices.getRoleById(id);
    if (!checkPermission(request, [PERMISSIONS.READ_ROLE], false)) {
      checkDelegatedPermissions(request, result.data?.permissions ?? []);
    }

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Role retrieved successfully",
      data: result.data,
    });
  },
);

export const PATCH = withActivityLog(
  "UPDATE_ROLE",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.UPDATE_ROLE]);

      const { id } = await params;

      const payload = await request.json();

      const validatedData =
        await RoleValidation.updateRoleZodSchema.parseAsync(payload);
      const { data: currentRole } = await roleServices.getRoleById(id);
      checkDelegatedPermissions(request, currentRole?.permissions ?? []);
      checkDelegatedPermissions(request, validatedData.permissions ?? []);

      const result = await roleServices.updateRoleById(id, validatedData);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Role updated successfully",
        data: result.data,
      });
    },
  ),
);

export const DELETE = withActivityLog(
  "SOFT_DELETE_ROLE",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      const currentUserId = request.headers.get("x-user-id") || "";

      checkPermission(request, [PERMISSIONS.SOFT_DELETE_ROLE]);

      const { id } = await params;

      const { data: role } = await roleServices.getRoleById(id);
      checkDelegatedPermissions(request, role?.permissions ?? []);
      const result = await roleServices.softDelete(id, currentUserId);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Role soft deleted successfully",
        data: result.data,
      });
    },
  ),
);
