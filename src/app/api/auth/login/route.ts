import dbConnect from "@/config/dbConnect";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";
import { MailDeliveryError } from "@/helpers/sendEmail";
import { setAuthCookies } from "@/modules/auth/auth-session";
import authServices from "@/modules/auth/auth.service";
import authValidation from "@/modules/auth/auth.validation";
import { catchPublicAsync } from "@/shared/catchAsync";
import sendResponse, { sendErrorResponse } from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchPublicAsync(async (request: NextRequest) => {
  await dbConnect();

  const body = await request.json();

  const validatedData = await authValidation.loginZodSchema.parseAsync(body);

  const trackingInfo = getTrackingInfo(request);

  const result = await authServices
    .loginUser(validatedData, trackingInfo)
    .catch((error: unknown) => {
      if (error instanceof MailDeliveryError) return null;
      throw error;
    });
  if (!result) {
    return sendErrorResponse({
      statusCode: 503,
      success: false,
      message:
        "Could not send the administrator sign-in code. Check the email service configuration.",
    });
  }
  if (result.verificationRequired) {
    return sendResponse({
      statusCode: 202,
      success: true,
      message: "A sign-in code was sent to your email address.",
      data: null,
    });
  }

  await setAuthCookies(request, {
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "User logged in successfully",
    data: result.user,
  });
});
