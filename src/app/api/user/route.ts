import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import {
  checkAccountType,
  checkAssignableRole,
} from "@/helpers/checkUserManagementAccess";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { userFilterableFields } from "@/modules/user/user.constants";
import userServices from "@/modules/user/user.service";
import UserValidation from "@/modules/user/user.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = withActivityLog(
  "CREATE_USER",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.CREATE_USER]);
    await dbConnect();

    const body = await request.json();

    const currentUserId = request.headers.get("x-user-id") || "";
    body.createdBy = currentUserId;

    const validatedData =
      await UserValidation.createUserZodSchema.parseAsync(body);
    checkAccountType(request, validatedData.type);
    await checkAssignableRole(request, validatedData.role);

    const result = await userServices.createUser(validatedData);

    return sendResponse({
      statusCode: 201,
      success: true,
      message: "User created successfully",
      data: result.data,
    });
  }),
);

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [PERMISSIONS.READ_USER]);
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(searchParams, userFilterableFields);

  const paginationOptions = pick(searchParams, paginationFields);

  const result = await userServices.getAllUsers(filters, paginationOptions);

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Users retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});
