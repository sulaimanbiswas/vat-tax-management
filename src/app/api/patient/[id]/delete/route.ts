import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import patientServices from "@/modules/patient/patient.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const PUT = withActivityLog(
  "DELETE_PATIENT",
  catchAsync(
    async (
      request: NextRequest,
      { params }: { params: Promise<{ id: string }> },
    ) => {
      await dbConnect();

      checkPermission(request, [PERMISSIONS.DELETE_PATIENT]);

      const { id } = await params;

      const result = await patientServices.deletePatient(id);

      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Patient deleted successfully",
        data: result.data,
      });
    },
  ),
);
