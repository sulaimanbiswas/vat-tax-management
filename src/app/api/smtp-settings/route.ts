import { NextResponse, type NextRequest } from "next/server";
import { ApiError } from "@/errors/api-error";
import { withActivityLog } from "@/helpers/withActivityLog";
import { enforceRateLimit } from "@/modules/auth/auth.service";
import {
  getSmtpSettings,
  saveSmtpSettings,
} from "@/modules/smtp-settings/smtp-settings.service";
import { smtpSettingsSchema } from "@/modules/smtp-settings/smtp-settings.validation";
import { catchAsync } from "@/shared/catchAsync";

function requireAdmin(request: NextRequest) {
  if (request.headers.get("x-user-type") !== "admin")
    throw new ApiError(403, "Only administrators can manage SMTP settings.");
}

export const GET = catchAsync(async (request: NextRequest) => {
  requireAdmin(request);
  const data = await getSmtpSettings();
  return NextResponse.json(
    { success: true, statusCode: 200, message: "SMTP settings loaded", data },
    { headers: { "Cache-Control": "private, no-store" } },
  );
});

export const PATCH = withActivityLog(
  "UPDATE_SMTP_SETTINGS",
  catchAsync(async (request: NextRequest) => {
    requireAdmin(request);
    const payload = smtpSettingsSchema.parse(await request.json());
    const userId = request.headers.get("x-user-id")!;
    await enforceRateLimit(`smtp-settings:${userId}`, 8, 60_000);
    const data = await saveSmtpSettings(payload, userId);
    return NextResponse.json(
      { success: true, statusCode: 200, message: "SMTP settings saved", data },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  }),
);
