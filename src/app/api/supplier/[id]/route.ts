import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import supplierServices from "@/modules/supplier/supplier.service";
import { updateSupplierZodSchema } from "@/modules/supplier/supplier.validation";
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
      PERMISSIONS.READ_OWN_SUPPLIER,
      PERMISSIONS.READ_ALL_SUPPLIER,
      PERMISSIONS.UPDATE_SUPPLIER,
    ]);

    const { id } = await params;
    const currentUserId = request.headers.get("x-user-id") || "";

    const hasReadAllPermission = checkPermission(
      request,
      [PERMISSIONS.READ_ALL_SUPPLIER],
      false,
    );

    const result = await supplierServices.getSupplierById(
      id,
      currentUserId,
      hasReadAllPermission,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Supplier retrieved successfully",
      data: result.data,
    });
  },
);

export const PATCH = withActivityLog(
  "UPDATE_SUPPLIER",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.UPDATE_SUPPLIER]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_ALL_SUPPLIER],
        false,
      );

      const payload = await request.json();
      payload.updatedBy = currentUserId;
      const validatedData = await updateSupplierZodSchema.parseAsync(payload);

      const result = await supplierServices.updateSupplierById(
        id,
        validatedData,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Supplier updated successfully",
        data: result.data,
      });
    },
  ),
);

export const DELETE = withActivityLog(
  "SOFT_DELETE_SUPPLIER",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();
      checkPermission(request, [PERMISSIONS.SOFT_DELETE_SUPPLIER]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_ALL_SUPPLIER],
        false,
      );

      const result = await supplierServices.softDelete(
        id,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Supplier deleted successfully",
        data: result.data,
      });
    },
  ),
);
