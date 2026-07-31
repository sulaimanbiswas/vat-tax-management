import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import supplierServices from "@/modules/supplier/supplier.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const DELETE = withActivityLog(
  "DELETE_SUPPLIER",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.DELETE_SUPPLIER]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_ALL_SUPPLIER],
        false,
      );

      const result = await supplierServices.deleteSupplier(
        id,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Supplier permanently deleted successfully",
        data: result.data,
      });
    },
  ),
);
