import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import vdsTdsServices from "@/modules/vds-tds/vds-tds.service";
import { updateVdsTdsZodSchema } from "@/modules/vds-tds/vds-tds.validation";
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
      PERMISSIONS.READ_OWN_VDS_TDS,
      PERMISSIONS.READ_ALL_VDS_TDS,
      PERMISSIONS.UPDATE_VDS_TDS,
    ]);

    const { id } = await params;
    const currentUserId = request.headers.get("x-user-id") || "";

    const hasReadAllPermission = checkPermission(
      request,
      [PERMISSIONS.READ_ALL_VDS_TDS],
      false,
    );

    const result = await vdsTdsServices.getVdsTdsById(
      id,
      currentUserId,
      hasReadAllPermission,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "VDS/TDS Assessment retrieved successfully",
      data: result.data,
    });
  },
);

export const PATCH = withActivityLog(
  "UPDATE_VDS_TDS",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.UPDATE_VDS_TDS]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_ALL_VDS_TDS],
        false,
      );

      const payload = await request.json();
      payload.updatedBy = currentUserId;
      const validatedData = await updateVdsTdsZodSchema.parseAsync(payload);

      const result = await vdsTdsServices.updateVdsTdsById(
        id,
        validatedData,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "VDS/TDS Assessment updated successfully",
        data: result.data,
      });
    },
  ),
);

export const DELETE = withActivityLog(
  "SOFT_DELETE_VDS_TDS",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();
      checkPermission(request, [PERMISSIONS.SOFT_DELETE_VDS_TDS]);

      const { id } = await params;
      const currentUserId = request.headers.get("x-user-id") || "";

      const hasReadAllPermission = checkPermission(
        request,
        [PERMISSIONS.READ_ALL_VDS_TDS],
        false,
      );

      const result = await vdsTdsServices.softDelete(
        id,
        currentUserId,
        hasReadAllPermission,
      );

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "VDS/TDS Assessment deleted successfully",
        data: result.data,
      });
    },
  ),
);
