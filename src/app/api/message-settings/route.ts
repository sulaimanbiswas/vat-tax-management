import type { NextRequest } from "next/server";
import dbConnect from "@/config/dbConnect";
import { ApiError } from "@/errors/api-error";
import { withActivityLog } from "@/helpers/withActivityLog";
import {
  getMushakEmailTemplate,
  saveMushakEmailTemplate,
} from "@/modules/message-settings/message-settings.service";
import { mushakEmailTemplateSchema } from "@/modules/message-settings/mushak-email-template";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";

function requireAdmin(request: NextRequest) {
  if (request.headers.get("x-user-type") !== "admin")
    throw new ApiError(403, "Only administrators can manage message settings.");
}

export const GET = catchAsync(async (request: NextRequest) => {
  requireAdmin(request);
  await dbConnect();
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Message settings loaded",
    data: await getMushakEmailTemplate(),
  });
});

export const PATCH = withActivityLog(
  "UPDATE_MESSAGE_SETTINGS",
  catchAsync(async (request: NextRequest) => {
    requireAdmin(request);
    const template = mushakEmailTemplateSchema.parse(await request.json());
    await dbConnect();
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Message settings saved",
      data: await saveMushakEmailTemplate(template),
    });
  }),
);
