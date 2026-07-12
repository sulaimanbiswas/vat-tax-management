import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { loginHistoryFilterableFields } from "@/modules/login-history/login-history.constants";
import loginHistoryServices from "@/modules/login-history/login-history.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  checkPermission(request, [
    PERMISSIONS.READ_ALL_LOGIN_HISTORY,
    PERMISSIONS.READ_OWN_LOGIN_HISTORY,
  ]);

  const searchParams = request.nextUrl.searchParams;
  const filters = pick(
    Object.fromEntries(searchParams),
    loginHistoryFilterableFields,
  );

  const paginationOptions = pick(
    Object.fromEntries(searchParams),
    paginationFields,
  );

  const finalFilters = { ...filters };

  const userPermission = request.headers.get("x-user-permission") || "";
  const userId = request.headers.get("x-user-id") || "";

  if (!userPermission.includes(PERMISSIONS.READ_ALL_LOGIN_HISTORY)) {
    finalFilters.userId = userId;
  }

  const result = await loginHistoryServices.getAllLoginHistories(
    finalFilters,
    paginationOptions,
  );

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Login histories retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});
