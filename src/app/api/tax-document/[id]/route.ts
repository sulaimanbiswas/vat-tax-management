import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { ApiError } from "@/errors/api-error";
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
      PERMISSIONS.READ_ALL_VDS_TDS,
      PERMISSIONS.READ_OWN_VDS_TDS,
    ]);
    await dbConnect();
    const { id } = await params;
    const userId = request.headers.get("x-user-id") || "";
    const canReadAll = checkPermission(
      request,
      [PERMISSIONS.READ_ALL_TAX_DOCUMENT, PERMISSIONS.READ_ALL_VDS_TDS],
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
      const userType = request.headers.get("x-user-type")?.toLowerCase();
      const userRole = request.headers.get("x-user-role")?.toLowerCase();

      if (userType !== "admin" && userRole !== "admin") {
        throw new ApiError(
          403,
          "Only an administrator can delete a generated tax document.",
        );
      }

      await dbConnect();
      const { id } = await params;
      const data = await taxDocumentServices.deleteTaxDocument(id);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Generated tax document deleted successfully",
        data,
      });
    },
  ),
);
