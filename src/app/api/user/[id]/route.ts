import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import {
  checkAccountType,
  checkAssignableRole,
  checkManagedUser,
} from "@/helpers/checkUserManagementAccess";
import { withActivityLog } from "@/helpers/withActivityLog";
import userServices from "@/modules/user/user.service";
import UserValidation from "@/modules/user/user.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();

    checkPermission(request, [PERMISSIONS.READ_USER, PERMISSIONS.UPDATE_USER]);

    const { id } = await params;

    if (!checkPermission(request, [PERMISSIONS.READ_USER], false)) {
      await checkManagedUser(request, id);
    }
    const result = await userServices.getUserById(id);

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "User retrieved successfully",
      data: result.data,
    });
  },
);

export const PATCH = withActivityLog(
  "UPDATE_USER",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.UPDATE_USER]);

      const { id } = await params;

      const payload = await request.json();

      const validatedData =
        await UserValidation.updateUserZodSchema.parseAsync(payload);
      await checkManagedUser(request, id);
      checkAccountType(request, validatedData.type);
      if (validatedData.role !== undefined) {
        await checkAssignableRole(request, validatedData.role);
      }

      const result = await userServices.updateUserById(id, validatedData);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "User updated successfully",
        data: result.data,
      });
    },
  ),
);

export const DELETE = withActivityLog(
  "SOFT_DELETE_USER",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      const currentUserId = request.headers.get("x-user-id") || "";

      checkPermission(request, [PERMISSIONS.SOFT_DELETE_USER]);

      const { id } = await params;

      await checkManagedUser(request, id);
      const result = await userServices.softDelete(id, currentUserId);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "User soft deleted successfully",
        data: result.data,
      });
    },
  ),
);
