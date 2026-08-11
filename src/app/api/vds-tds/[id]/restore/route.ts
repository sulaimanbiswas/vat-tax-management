import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import vdsTdsServices from "@/modules/vds-tds/vds-tds.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const PUT = withActivityLog(
  "RESTORE_VDS_TDS",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.RESTORE_VDS_TDS]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_ALL_VDS_TDS],
        false,
      );

      const result = await vdsTdsServices.restoreVdsTds(
        id,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "VDS/TDS Assessment restored successfully",
        data: result.data,
      });
    },
  ),
);
