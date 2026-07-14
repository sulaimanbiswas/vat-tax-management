import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import userServices from "@/modules/user/user.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const PUT = withActivityLog(
  "RESTORE_USER",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      const currentUserId = request.headers.get("x-user-id") || "";

      checkPermission(request, [PERMISSIONS.RESTORE_USER]);

      const { id } = await params;

      const result = await userServices.restoreUser(id, currentUserId);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "User restored successfully",
        data: result.data,
      });
    },
  ),
);
