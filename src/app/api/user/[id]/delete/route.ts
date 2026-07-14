import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import userServices from "@/modules/user/user.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const PUT = withActivityLog(
  "DELETE_USER",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.DELETE_USER]);

      const { id } = await params;

      const result = await userServices.deleteUser(id);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "User deleted successfully",
        data: result.data,
      });
    },
  ),
);
