import dbConnect from "@/config/dbConnect";
import userServices from "@/modules/user/user.service";
import UserValidation from "@/modules/user/user.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (req: NextRequest) => {
  await dbConnect();

  const body = await req.json();

  const validatedData =
    await UserValidation.createUserZodSchema.parseAsync(body);

  const result = await userServices.createUser(validatedData);

  return sendResponse({
    statusCode: 201,
    success: true,
    message: "User created successfully",
    data: result.data,
  });
});
