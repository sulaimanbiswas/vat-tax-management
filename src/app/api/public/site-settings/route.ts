import dbConnect from "@/config/dbConnect";
import siteSettingsServices from "@/modules/site-settings/site-settings.service";
import { publicSiteSettings } from "@/modules/site-settings/site-settings.validation";
import { catchPublicAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";

export const GET = catchPublicAsync(async () => {
  await dbConnect();
  const data = await siteSettingsServices.getSiteSettings();
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Public site settings retrieved successfully",
    data: publicSiteSettings(data),
  });
});
