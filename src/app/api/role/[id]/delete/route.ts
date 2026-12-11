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
  "DELETE_ROLE",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.DELETE_ROLE]);

      const { id } = await params;

      const { data: role } = await roleServices.getRoleById(id, true);
      checkDelegatedPermissions(request, role?.permissions ?? []);
      const result = await roleServices.deleteRole(id);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Role deleted successfully",
        data: result.data,
      });
    },
  ),
);
