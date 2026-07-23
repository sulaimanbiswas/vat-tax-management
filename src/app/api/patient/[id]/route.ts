import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import patientServices from "@/modules/patient/patient.service";
import PatientValidation from "@/modules/patient/patient.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();

    checkPermission(request, [
      PERMISSIONS.READ_OWN_PATIENT,
      PERMISSIONS.READ_ALL_PATIENT,
    ]);

    const { id } = await params;

    const result = await patientServices.getPatientById(id);

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Patient retrieved successfully",
      data: result.data,
    });
  },
);

export const PATCH = withActivityLog(
  "UPDATE_PATIENT",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.UPDATE_PATIENT]);

      const { id } = await params;

      const payload = await request.json();

      const validatedData =
        await PatientValidation.updatePatientZodSchema.parseAsync(payload);

      const result = await patientServices.updatePatientById(id, validatedData);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Patient updated successfully",
        data: result.data,
      });
    },
  ),
);

export const DELETE = withActivityLog(
  "SOFT_DELETE_PATIENT",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      const currentUserId = request.headers.get("x-user-id") || "";

      checkPermission(request, [PERMISSIONS.SOFT_DELETE_PATIENT]);

      const { id } = await params;

      const result = await patientServices.softDelete(id, currentUserId);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Patient soft deleted successfully",
        data: result.data,
      });
    },
  ),
);
