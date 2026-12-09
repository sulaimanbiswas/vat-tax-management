import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { generateSelectablePdf } from "@/modules/pdf/pdf.service";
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
  const html = renderTdsReturn(!download);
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

  const pdf = await generateSelectablePdf({ html });
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      ...headers,
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="TDS-Return.pdf"',
    },
  });
});
