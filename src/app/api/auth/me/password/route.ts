import dbConnect from "@/config/dbConnect";
import { ApiError } from "@/errors/api-error";
import authServices from "@/modules/auth/auth.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  await dbConnect();
  const userId = request.headers.get("x-user-id");
  if (!userId) throw new ApiError(401, "Unauthorized access");
  await authServices.changePassword(userId, await request.json());
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Password changed successfully",
    data: null,
  });
});
