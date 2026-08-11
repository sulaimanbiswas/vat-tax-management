import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { vdsTdsFilterableFields } from "@/modules/vds-tds/vds-tds.constants";
import vdsTdsServices from "@/modules/vds-tds/vds-tds.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = withActivityLog(
  "READ_TRASHED_VDS_TDS",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.READ_TRASHED_VDS_TDS]);
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;

    const filters = pick(searchParams, vdsTdsFilterableFields);

    const paginationOptions = pick(searchParams, paginationFields);

    const result = await vdsTdsServices.getTrashedVdsTds(
      filters,
      paginationOptions,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "VDS/TDS Assessment retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  }),
);
