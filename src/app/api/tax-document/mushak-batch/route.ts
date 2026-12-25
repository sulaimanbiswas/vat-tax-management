import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { generateMushakBatchSchema } from "@/modules/tax-document/tax-document.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import type { NextRequest } from "next/server";

export const POST = withActivityLog(
  "ISSUE_SUPPLIER_MUSHAK_BATCH",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.CREATE_TAX_DOCUMENT]);
    checkPermission(request, [
      PERMISSIONS.READ_ALL_TAX_DOCUMENT,
      PERMISSIONS.READ_OWN_TAX_DOCUMENT,
    ]);
    checkPermission(request, [
      PERMISSIONS.READ_ALL_VDS_TDS,
      PERMISSIONS.READ_OWN_VDS_TDS,
    ]);
    const { filters, batchId } = generateMushakBatchSchema.parse(
      await request.json(),
    );
    const userId = request.headers.get("x-user-id")!;
    const canReadAll = checkPermission(
      request,
      [PERMISSIONS.READ_ALL_VDS_TDS],
      false,
    );
    await dbConnect();
    const data = await taxDocumentServices.generateMushakBatch(
      filters,
      batchId,
      userId,
      !canReadAll,
    );
    return sendResponse({
      statusCode: 201,
      success: true,
      message: "Supplier certificates issued",
      data,
    });
  }),
);
