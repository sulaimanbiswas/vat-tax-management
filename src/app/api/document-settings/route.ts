import dbConnect from "@/config/dbConnect";
import { settingsPermissions } from "@/constants/settings-permissions";
import { ApiError } from "@/errors/api-error";
import { checkPermission } from "@/helpers/checkPermission";
import documentSettingsServices from "@/modules/document-settings/document-settings.service";
import { documentSettingsSchema } from "@/modules/document-settings/document-settings.validation";
import siteSettingsServices from "@/modules/site-settings/site-settings.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, settingsPermissions.document.view);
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
  checkPermission(request, [settingsPermissions.document.update]);
  await dbConnect();
  const payload = await documentSettingsSchema.parseAsync(await request.json());
  if (
    payload.notifications.emailOnDocumentIssue &&
    !payload.notifications.complianceEmail &&
    !(await siteSettingsServices.getSiteSettings()).general.adminEmail
  ) {
    throw new ApiError(
      400,
      "Enter a compliance email or set the site admin email to send issuance notices.",
    );
  }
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
