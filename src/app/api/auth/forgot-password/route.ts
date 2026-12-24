import { NextRequest } from "next/server";
import { catchPublicAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import dbConnect from "@/config/dbConnect";
import authServices from "@/modules/auth/auth.service";
import AuthValidation from "@/modules/auth/auth.validation";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";

export const POST = catchPublicAsync(async (req: NextRequest) => {
  await dbConnect();
  const body = await req.json();

  const validatedData =
    await AuthValidation.forgotPasswordZodSchema.parseAsync(body);

  await authServices.forgotPassword(
    validatedData.email,
    getTrackingInfo(req).ipAddress,
  );

  return sendResponse({
    statusCode: 200,
    success: true,
    message:
      "If the account can be recovered, a code will be sent to its email address.",
    data: null,
  });
});
