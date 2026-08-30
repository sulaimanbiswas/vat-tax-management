import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import siteSettingsServices from "@/modules/site-settings/site-settings.service";
import { siteSettingsSchema } from "@/modules/site-settings/site-settings.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_SITE_SETTINGS,
    PERMISSIONS.UPDATE_SITE_SETTINGS,
    PERMISSIONS.READ_COMPANY_SETTINGS,
    PERMISSIONS.READ_ALL_VDS_TDS,
  ]);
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
  checkPermission(request, [
    PERMISSIONS.UPDATE_SITE_SETTINGS,
    PERMISSIONS.UPDATE_COMPANY_SETTINGS,
    PERMISSIONS.UPDATE_VDS_TDS,
  ]);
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
