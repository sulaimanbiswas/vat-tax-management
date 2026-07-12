import { NextRequest } from "next/server";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import dbConnect from "@/config/dbConnect";
import authServices from "@/modules/auth/auth.service";
import AuthValidation from "@/modules/auth/auth.validation";

export const POST = catchAsync(async (req: NextRequest) => {
  await dbConnect();
  const body = await req.json();

  const validatedData =
    await AuthValidation.forgotPasswordZodSchema.parseAsync(body);

  await authServices.forgotPassword(validatedData.email);

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "An OTP has been sent to your email",
    data: null,
  });
});
