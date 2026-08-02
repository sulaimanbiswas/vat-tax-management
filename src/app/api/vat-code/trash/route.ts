import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { vatCodeFilterableFields } from "@/modules/vat-code/vat-code.constants";
import vatCodeServices from "@/modules/vat-code/vat-code.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = withActivityLog(
  "READ_TRASHED_VAT_CODE",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.READ_TRASHED_VAT_CODE]);
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;

    const filters = pick(searchParams, vatCodeFilterableFields);

    const paginationOptions = pick(searchParams, paginationFields);

    const result = await vatCodeServices.getTrashedVatCodes(
      filters,
      paginationOptions,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Vat codes retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  }),
);
