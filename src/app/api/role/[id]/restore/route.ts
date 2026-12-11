import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import {
  checkDelegatedPermissions,
  checkPermission,
} from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import roleServices from "@/modules/role/role.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const PUT = withActivityLog(
  "RESTORE_ROLE",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      const currentUserId = request.headers.get("x-user-id") || "";

      checkPermission(request, [PERMISSIONS.RESTORE_ROLE]);

      const { id } = await params;

      const { data: role } = await roleServices.getRoleById(id, true);
      checkDelegatedPermissions(request, role?.permissions ?? []);
      const result = await roleServices.restoreRole(id, currentUserId);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Role restored successfully",
        data: result.data,
      });
    },
  ),
);
