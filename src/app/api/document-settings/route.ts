import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import documentSettingsServices from "@/modules/document-settings/document-settings.service";
import { documentSettingsSchema } from "@/modules/document-settings/document-settings.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_DOCUMENT_SETTINGS,
    PERMISSIONS.UPDATE_DOCUMENT_SETTINGS,
    PERMISSIONS.READ_COMPANY_SETTINGS,
    PERMISSIONS.READ_ALL_VDS_TDS,
  ]);
  await dbConnect();
  const data = await documentSettingsServices.getDocumentSettings();
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Document settings retrieved successfully",
    data,
  });
});

export const PATCH = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.UPDATE_DOCUMENT_SETTINGS,
    PERMISSIONS.UPDATE_COMPANY_SETTINGS,
    PERMISSIONS.UPDATE_VDS_TDS,
  ]);
  await dbConnect();
  const payload = await documentSettingsSchema.parseAsync(await request.json());
  const data = await documentSettingsServices.updateDocumentSettings(
    payload,
    request.headers.get("x-user-id") || "",
  );
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Document settings saved successfully",
    data,
  });
});
