import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { vdsTdsFilterableFields } from "@/modules/vds-tds/vds-tds.constants";
import vdsTdsServices from "@/modules/vds-tds/vds-tds.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ALL_VDS_TDS,
    PERMISSIONS.READ_OWN_VDS_TDS,
  ]);
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(searchParams, [
    ...vdsTdsFilterableFields,
    "startFrom",
    "endTo",
  ]);

  const currentUserId = request.headers.get("x-user-id") || "";

  if (!checkPermission(request, [PERMISSIONS.READ_ALL_VDS_TDS], false)) {
    filters.createdBy = currentUserId;
  }

  const result = await vdsTdsServices.getMushakReport(filters);

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Report data retrieved successfully",
    data: result.data,
  });
});
