import dbConnect from "@/config/dbConnect";
import { ApiError } from "@/errors/api-error";
import { setAuthCookies } from "@/modules/auth/auth-session";
import authServices from "@/modules/auth/auth.service";
import { catchPublicAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const POST = catchPublicAsync(async (request: NextRequest) => {
  await dbConnect();

  const cookieStore = await cookies();

  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (!refreshToken) {
    throw new ApiError(401, "You are not logged in. Please login to continue.");
  }

  const result = await authServices.refreshToken(refreshToken);

  await setAuthCookies(request, {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
    refreshMaxAge: result.refreshMaxAge,
  });

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Access token refreshed successfully.",
    data: null,
  });
});
