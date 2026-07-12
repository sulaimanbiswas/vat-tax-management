import { NextRequest } from "next/server";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import dbConnect from "@/config/dbConnect";
import authServices from "@/modules/auth/auth.service";
import authValidation from "@/modules/auth/auth.validation";

export const POST = catchAsync(async (req: NextRequest) => {
  await dbConnect();
  const body = await req.json();

  const validatedData =
    await authValidation.resetPasswordZodSchema.parseAsync(body);

  await authServices.resetPassword(validatedData);

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Password has been reset successfully. You can now login.",
    data: null,
  });
});
