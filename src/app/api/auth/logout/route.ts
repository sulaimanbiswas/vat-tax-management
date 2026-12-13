import dbConnect from "@/config/dbConnect";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";
import authServices from "@/modules/auth/auth.service";
import { catchPublicAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { authenticateRequest } from "@/proxy/auth.proxy";
import { ApiError } from "@/errors/api-error";

export const POST = catchPublicAsync(async (request: NextRequest) => {
  await dbConnect();

  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;

  const trackingInfo = getTrackingInfo(request);

  const session = await authenticateRequest(request).catch((error: unknown) => {
    if (!(error instanceof ApiError) || error.statusCode !== 401) throw error;
  });
  await authServices.logoutUser(refreshToken, session?.sessionId, trackingInfo);

  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Logged out successfully",
    data: null,
  });
});
