import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import pick from "@/helpers/pick";
import { userFilterableFields } from "@/modules/user/user.constants";
import userServices from "@/modules/user/user.service";
import UserValidation from "@/modules/user/user.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  console.log("POST request received at /api/users");

  await dbConnect();

  const body = await request.json();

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


export const GET = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(Object.fromEntries(searchParams), userFilterableFields);

  const paginationOptions = pick(
    Object.fromEntries(searchParams),
    paginationFields,
  );

  const result = await userServices.getAllUsers(filters, paginationOptions);

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Users retrieved successfully",
    data: result.data,
  });
});
