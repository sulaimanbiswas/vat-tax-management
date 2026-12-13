import dbConnect from "@/config/dbConnect";
import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";
import { enforceRateLimit } from "@/modules/auth/auth.service";
import { generateSelectablePdf } from "@/modules/pdf/pdf.service";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { catchPublicAsync } from "@/shared/catchAsync";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export const GET = catchPublicAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();
    const { id } = await params;
    await enforceRateLimit(
      `pdf:network:${getTrackingInfo(request).ipAddress}`,
      30,
      60_000,
    );
    const document = await taxDocumentServices.getPublicTaxDocumentById(
      id,
      request,
    );
    await enforceRateLimit(`pdf:document:${id}`, 6, 60_000);
    const appUrl = ENV.APP_URL && URL.parse(ENV.APP_URL);
    if (
      !appUrl ||
      !["http:", "https:"].includes(appUrl.protocol) ||
      appUrl.username ||
      appUrl.password ||
      (ENV.NODE_ENV === "production" && appUrl.protocol !== "https:")
    ) {
      throw new ApiError(
        503,
        "PDF rendering requires a configured application origin.",
      );
    }
    const shareUrl = new URL(
      document.documentType === "tds-certificate"
        ? "/share/tds-certificate"
        : "/share/mushak/6.6",
      appUrl.origin,
    );
    shareUrl.searchParams.set("id", id);
    shareUrl.searchParams.set("pdf", "1");
    const pdf = await generateSelectablePdf({
      url: shareUrl,
      dataPath: `/api/public/tax-document/${id}`,
      data: document,
      externalShare: request.headers.has("x-document-share"),
    });
    const safeNumber = String(document.documentNumber).replace(
      /[^a-zA-Z0-9._-]+/g,
      "-",
    );

    return new NextResponse(new Uint8Array(pdf), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Length": String(pdf.length),
        "Content-Disposition": `attachment; filename="${document.documentType === "tds-certificate" ? "TDS" : "Mushak-6.6"}-${safeNumber}.pdf"`,
        "Cache-Control": "private, no-store",
        "Referrer-Policy": "no-referrer",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
);
