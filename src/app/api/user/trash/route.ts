import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { userFilterableFields } from "@/modules/user/user.constants";
import userServices from "@/modules/user/user.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = withActivityLog(
  "READ_TRASHED_USER",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.READ_TRASHED_USER]);
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;

    const filters = pick(searchParams, userFilterableFields);

    const paginationOptions = pick(searchParams, paginationFields);

    const result = await userServices.getTrashedUsers(
      filters,
      paginationOptions,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Users retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  }),
);
