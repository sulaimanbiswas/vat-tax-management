import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import activityLogServices from "@/modules/activity-log/activity-log.service";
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
      PERMISSIONS.READ_ALL_ACTIVITY_LOG,
      PERMISSIONS.READ_OWN_ACTIVITY_LOG,
    ]);

    const { id } = await params;

    const result = await activityLogServices.getActivityLogById(
      id,
      checkPermission(request, [PERMISSIONS.READ_ALL_ACTIVITY_LOG], false)
        ? undefined
        : request.headers.get("x-user-id") || "",
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Activity log retrieved successfully",
      data: result.data,
    });
  },
);
