import dbConnect from "@/config/dbConnect";
import companySettingsServices, {
  formatSettingsAddress,
} from "@/modules/company-settings/company-settings.service";
import { documentOutputSettings } from "@/lib/paper-sizes";
import documentSettingsServices from "@/modules/document-settings/document-settings.service";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { generateSelectablePdf } from "@/modules/pdf/pdf.service";
import { enforceRateLimit } from "@/modules/auth/auth.service";
import { renderTdsReturn } from "@/modules/tax-document/tds-return";
import { catchAsync } from "@/shared/catchAsync";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ALL_VDS_TDS,
    PERMISSIONS.READ_OWN_VDS_TDS,
  ]);

  const download = request.nextUrl.searchParams.get("pdf") === "1";
  const preview = request.nextUrl.searchParams.get("preview") !== "embedded";
  await dbConnect();
  const [settings, { printing }] = await Promise.all([
    companySettingsServices.getCompanySettings(),
    documentSettingsServices.getDocumentSettings(),
  ]);
  const html = renderTdsReturn(
    !download && preview,
    {
      name: settings.company?.legalName,
      tin: settings.tax?.tin,
      circle: settings.tax?.taxCircle,
      zone: settings.tax?.taxZone,
      address: settings.registeredAddress?.addressLine1
        ? formatSettingsAddress(settings.registeredAddress)
        : "",
      phone: settings.company?.phone,
      email: settings.company?.email,
    },
    settings.authorizedOfficer || {},
    documentOutputSettings(printing),
  );
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };

  if (!download) {
    return new NextResponse(html, {
      headers: {
        ...headers,
        "Content-Type": "text/html; charset=utf-8",
        "Content-Security-Policy":
          "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
      },
    });
  }

  await enforceRateLimit(
    `tds-return:${request.headers.get("x-user-id")}`,
    6,
    60_000,
  );
  const pdf = await generateSelectablePdf({ html });
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="TDS-Return.pdf"',
    },
  });
});
