import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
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

      const currentRoleId = request.headers.get("x-role-id") || "";

      checkPermission(request, [PERMISSIONS.RESTORE_ROLE]);

      const { id } = await params;

      const result = await roleServices.restoreRole(id, currentRoleId);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Role restored successfully",
        data: result.data,
      });
    },
  ),
);
