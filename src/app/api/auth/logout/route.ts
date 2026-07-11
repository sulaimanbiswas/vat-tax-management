import dbConnect from "@/config/dbConnect";
import { authServices } from "@/modules/auth/auth.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { cookies } from "next/headers";

export const POST = catchAsync(async () => {
  await dbConnect();

  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;

  if (refreshToken) {
    await authServices.logoutUser(refreshToken);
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
