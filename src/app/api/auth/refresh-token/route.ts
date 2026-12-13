import dbConnect from "@/config/dbConnect";
import { accessTokenLifetime } from "@/config/env";
import { ApiError } from "@/errors/api-error";
import authServices from "@/modules/auth/auth.service";
import { catchPublicAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { cookies } from "next/headers";

export const POST = catchPublicAsync(async () => {
  await dbConnect();

  const cookieStore = await cookies();

  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!refreshToken) {
    throw new ApiError(401, "You are not logged in. Please login to continue.");
  }

  const result = await authServices.refreshToken(refreshToken);

  cookieStore.set("accessToken", result.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: Math.min(accessTokenLifetime, result.refreshMaxAge),
    path: "/",
  });
  cookieStore.set("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: result.refreshMaxAge,
    path: "/",
  });

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Access token refreshed successfully.",
    data: null,
  });
});
