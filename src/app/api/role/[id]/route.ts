import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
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

    checkPermission(request, [PERMISSIONS.READ_ROLE]);

    const { id } = await params;

    const result = await roleServices.getRoleById(id);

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

      const currentRoleId = request.headers.get("x-role-id") || "";

      checkPermission(request, [PERMISSIONS.SOFT_DELETE_ROLE]);

      const { id } = await params;

      const result = await roleServices.softDelete(id, currentRoleId);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Role soft deleted successfully",
        data: result.data,
      });
    },
  ),
);
