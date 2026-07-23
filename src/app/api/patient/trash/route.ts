import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { patientFilterableFields } from "@/modules/patient/patient.constants";
import patientServices from "@/modules/patient/patient.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = withActivityLog(
  "READ_TRASHED_PATIENT",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.READ_TRASHED_PATIENT]);
    await dbConnect();

    const searchParams = request.nextUrl.searchParams;

    const filters = pick(searchParams, patientFilterableFields);

    const paginationOptions = pick(searchParams, paginationFields);

    const result = await patientServices.getTrashedPatients(
      filters,
      paginationOptions,
    );

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Patients retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  }),
);
