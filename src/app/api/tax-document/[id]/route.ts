import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    checkPermission(request, [
      PERMISSIONS.READ_ALL_TAX_DOCUMENT,
      PERMISSIONS.READ_OWN_TAX_DOCUMENT,
    ]);
    await dbConnect();
    const { id } = await params;
    const userId = request.headers.get("x-user-id") || "";
    const canReadAll = checkPermission(
      request,
      [PERMISSIONS.READ_ALL_TAX_DOCUMENT],
      false,
    );
    const data = await taxDocumentServices.getTaxDocumentById(
      id,
      userId,
      canReadAll,
    );
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Tax document retrieved successfully",
      data,
    });
  },
);

export const DELETE = withActivityLog(
  "DELETE_GENERATED_TAX_DOCUMENT",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      checkPermission(request, [PERMISSIONS.DELETE_TAX_DOCUMENT]);
      const canReadAll = checkPermission(
        request,
        [PERMISSIONS.READ_ALL_TAX_DOCUMENT],
        false,
      );
      if (!canReadAll)
        checkPermission(request, [PERMISSIONS.READ_OWN_TAX_DOCUMENT]);

      await dbConnect();
      const { id } = await params;
      const data = await taxDocumentServices.deleteTaxDocument(
        id,
        canReadAll ? undefined : request.headers.get("x-user-id") || "",
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Generated tax document deleted successfully",
        data,
      });
    },
  ),
);
