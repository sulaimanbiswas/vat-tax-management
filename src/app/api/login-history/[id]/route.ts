import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import loginHistoryServices from "@/modules/login-history/login-history.service";
import LoginHistoryValidation from "@/modules/login-history/login-history.validation";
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

export const PATCH = catchAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();

    checkPermission(request, [PERMISSIONS.UPDATE_LOGIN_HISTORY]);

    const { id } = await params;

    const payload = await request.json();

    const validatedData =
      await LoginHistoryValidation.updateLoginHistoryZodSchema.parseAsync(
        payload,
      );

    const result = await loginHistoryServices.updateLoginHistoryById(
      id,
      validatedData,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Login history updated successfully",
      data: result.data,
    });
  },
);
