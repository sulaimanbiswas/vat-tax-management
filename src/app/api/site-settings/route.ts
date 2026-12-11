import dbConnect from "@/config/dbConnect";
import { settingsPermissions } from "@/constants/settings-permissions";
import { checkPermission } from "@/helpers/checkPermission";
import siteSettingsServices from "@/modules/site-settings/site-settings.service";
import { siteSettingsSchema } from "@/modules/site-settings/site-settings.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, settingsPermissions.site.view);
  await dbConnect();
  const data = await siteSettingsServices.getSiteSettings();
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Site settings retrieved successfully",
    data,
  });
});

export const PATCH = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [settingsPermissions.site.update]);
  await dbConnect();
  const payload = await siteSettingsSchema.parseAsync(await request.json());
  const data = await siteSettingsServices.updateSiteSettings(
    payload,
    request.headers.get("x-user-id") || "",
  );
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Site settings saved successfully",
    data,
  });
});
