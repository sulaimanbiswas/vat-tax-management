import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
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
