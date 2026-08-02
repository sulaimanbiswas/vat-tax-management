import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import vatCodeServices from "@/modules/vat-code/vat-code.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const DELETE = withActivityLog(
  "DELETE_VAT_CODE",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.DELETE_VAT_CODE]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_VAT_CODE],
        false,
      );

      const result = await vatCodeServices.deleteVatCode(
        id,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Vat code permanently deleted successfully",
        data: result.data,
      });
    },
  ),
);
