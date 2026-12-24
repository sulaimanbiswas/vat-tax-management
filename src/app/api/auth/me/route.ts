import dbConnect from "@/config/dbConnect";
import { ApiError } from "@/errors/api-error";
import authServices from "@/modules/auth/auth.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";
import { cookies } from "next/headers";

export const GET = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  const userId = request.headers.get("x-user-id");

  if (!userId) {
    throw new ApiError(401, "Unauthorized access. User ID not found.");
  }

  const user = await authServices.getMe(userId);

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "User profile retrieved successfully",
    data: user?.data,
  });
});

export const PATCH = catchAsync(async (request: NextRequest) => {
  await dbConnect();
  const userId = request.headers.get("x-user-id");
  if (!userId) throw new ApiError(401, "Unauthorized access");
  const result = await authServices.updateProfile(userId, await request.json());
  if (result.verificationRequired) {
    return sendResponse({
      statusCode: 202,
      success: true,
      message: "Check your email for the verification code.",
      data: null,
    });
  }
  if (result.emailChanged) {
    const cookieStore = await cookies();
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Email address updated. Sign in again.",
      data: null,
    });
  }
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Profile updated successfully",
    data: result.data,
  });
});
