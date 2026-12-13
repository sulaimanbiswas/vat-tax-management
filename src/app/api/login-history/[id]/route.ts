import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import loginHistoryServices from "@/modules/login-history/login-history.service";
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
      PERMISSIONS.READ_ALL_LOGIN_HISTORY,
      PERMISSIONS.READ_OWN_LOGIN_HISTORY,
    ]);

    const { id } = await params;

    const result = await loginHistoryServices.getLoginHistoryById(
      id,
      checkPermission(request, [PERMISSIONS.READ_ALL_LOGIN_HISTORY], false)
        ? undefined
        : request.headers.get("x-user-id") || "",
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Login history retrieved successfully",
      data: result.data,
    });
  },
);
