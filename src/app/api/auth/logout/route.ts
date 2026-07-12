import dbConnect from "@/config/dbConnect";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";
import authServices from "@/modules/auth/auth.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;

  const trackingInfo = getTrackingInfo(request);

  if (refreshToken) {
    await authServices.logoutUser(refreshToken, trackingInfo);
  }

  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Logged out successfully",
    data: null,
  });
});
