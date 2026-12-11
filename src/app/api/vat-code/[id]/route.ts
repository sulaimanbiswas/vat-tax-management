import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import vatCodeServices from "@/modules/vat-code/vat-code.service";
import { updateVatCodeZodSchema } from "@/modules/vat-code/vat-code.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();

    checkPermission(request, [
      PERMISSIONS.READ_VAT_CODE,
      PERMISSIONS.UPDATE_VAT_CODE,
    ]);

    const { id } = await params;
    const currentUserId = request.headers.get("x-user-id") || "";

    const hasReadAllPermission = checkPermission(
      request,
      [PERMISSIONS.READ_VAT_CODE],
      false,
    );

    const result = await vatCodeServices.getVatCodeById(
      id,
      currentUserId,
      hasReadAllPermission,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Vat code retrieved successfully",
      data: result.data,
    });
  },
);

export const PATCH = withActivityLog(
  "UPDATE_VAT_CODE",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.UPDATE_VAT_CODE]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_VAT_CODE],
        false,
      );

      const payload = await request.json();
      payload.updatedBy = currentUserId;
      const validatedData = await updateVatCodeZodSchema.parseAsync(payload);

      const result = await vatCodeServices.updateVatCodeById(
        id,
        validatedData,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Vat code updated successfully",
        data: result.data,
      });
    },
  ),
);

export const DELETE = withActivityLog(
  "SOFT_DELETE_VAT_CODE",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();
      checkPermission(request, [PERMISSIONS.SOFT_DELETE_VAT_CODE]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_VAT_CODE],
        false,
      );

      const result = await vatCodeServices.softDelete(
        id,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Vat code deleted successfully",
        data: result.data,
      });
    },
  ),
);
