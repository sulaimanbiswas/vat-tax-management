import dbConnect from "@/config/dbConnect";
import { ApiError } from "@/errors/api-error";
import authServices from "@/modules/auth/auth.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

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
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Profile updated successfully",
    data: result.data,
  });
});
