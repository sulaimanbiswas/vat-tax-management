import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import companySettingsServices from "@/modules/company-settings/company-settings.service";
import { companySettingsSchema } from "@/modules/company-settings/company-settings.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_COMPANY_SETTINGS,
    PERMISSIONS.UPDATE_COMPANY_SETTINGS,
    PERMISSIONS.READ_ALL_VDS_TDS,
  ]);
  await dbConnect();
  const data = await companySettingsServices.getCompanySettings();
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Company settings retrieved successfully",
    data,
  });
});

export const PATCH = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.UPDATE_COMPANY_SETTINGS,
    PERMISSIONS.UPDATE_VDS_TDS,
  ]);
  await dbConnect();
  const payload = await companySettingsSchema.parseAsync(await request.json());
  const userId = request.headers.get("x-user-id") || "";
  const data = await companySettingsServices.updateCompanySettings(
    payload,
    userId,
  );
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Company and compliance settings saved successfully",
    data,
  });
});
