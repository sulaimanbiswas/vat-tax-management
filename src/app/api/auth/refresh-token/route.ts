import dbConnect from "@/config/dbConnect";
import { ApiError } from "@/errors/api-error";
import authServices from "@/modules/auth/auth.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NullExpression } from "mongoose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  const cookieStore = await cookies();

  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!refreshToken) {
    throw new ApiError(401, "You are not logged in. Please login to continue.");
  }

  const result = await authServices.refreshToken(refreshToken);

  const accessExpiresIn =
    Number(process.env.JWT_ACCESS_TOKEN_EXPIRES_IN) || 900;

  cookieStore.set("accessToken", result.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: accessExpiresIn,
    path: "/",
  });

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Access token refreshed successfully.",
    data: null,
  });
});
