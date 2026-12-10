import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import supplierServices from "@/modules/supplier/supplier.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = withActivityLog(
  "RESET_OUTDATED_SUPPLIER_PSR",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.UPDATE_SUPPLIER]);
    checkPermission(request, [PERMISSIONS.READ_ALL_SUPPLIER]);
    await dbConnect();

    const currentUserId = request.headers.get("x-user-id") || "";
    const result = await supplierServices.resetOutdatedPsr(currentUserId);

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Supplier PSR reset completed",
      data: result,
    });
  }),
);
