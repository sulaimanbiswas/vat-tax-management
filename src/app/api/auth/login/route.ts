import dbConnect from "@/config/dbConnect";
import ENV from "@/config/env";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";
import authServices from "@/modules/auth/auth.service";
import authValidation from "@/modules/auth/auth.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  const body = await request.json();

  const validatedData = await authValidation.loginZodSchema.parseAsync(body);

  const trackingInfo = getTrackingInfo(request);

  const result = await authServices.loginUser(validatedData, trackingInfo);

  const cookieStore = await cookies();

  const accessExpiresIn =
    Number(process.env.JWT_ACCESS_TOKEN_EXPIRES_IN) || 900;
  const refreshExpiresIn =
    Number(process.env.JWT_REFRESH_TOKEN_EXPIRES_IN) || 604800;

  cookieStore.set("accessToken", result.accessToken, {
    httpOnly: true,
    secure: ENV.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: accessExpiresIn,
    path: "/",
  });

  cookieStore.set("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: ENV.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: refreshExpiresIn,
    path: "/",
  });

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "User logged in successfully",
    data: result.user,
  });
});
