import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { withActivityLog } from "@/helpers/withActivityLog";
import { patientFilterableFields } from "@/modules/patient/patient.constants";
import patientServices from "@/modules/patient/patient.service";
import PatientValidation from "@/modules/patient/patient.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = withActivityLog(
  "CREATE_PATIENT",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.CREATE_PATIENT]);
    await dbConnect();

    const body = await request.json();

    const currentUserId = request.headers.get("x-user-id") || "";
    body.createdBy = currentUserId;

    const validatedData =
      await PatientValidation.createPatientZodSchema.parseAsync(body);

    const result = await patientServices.createPatient(validatedData);

    return sendResponse({
      statusCode: 201,
      success: true,
      message: "Patient created successfully",
      data: result.data,
    });
  }),
);

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ALL_PATIENT,
    PERMISSIONS.CREATE_PATIENT,
    PERMISSIONS.UPDATE_PATIENT,
    PERMISSIONS.SOFT_DELETE_PATIENT,
  ]);
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;

  const filters = pick(searchParams, patientFilterableFields);

  const paginationOptions = pick(searchParams, paginationFields);

  const result = await patientServices.getAllPatients(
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
});
