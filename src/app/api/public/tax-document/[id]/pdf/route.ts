import dbConnect from "@/config/dbConnect";
import ENV from "@/config/env";
import { generateSelectablePdf } from "@/modules/pdf/pdf.service";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { catchAsync } from "@/shared/catchAsync";
import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export const GET = catchAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();
    const { id } = await params;
    const document = await taxDocumentServices.getPublicTaxDocumentById(id);
    const configuredOrigin = ENV.APP_URL
      ? new URL(ENV.APP_URL).origin
      : ENV.API_BASE_URL
        ? new URL(ENV.API_BASE_URL).origin
        : request.nextUrl.origin;
    const shareUrl = new URL(
      document.documentType === "tds-certificate"
        ? "/share/tds-certificate"
        : "/share/mushak/6.6",
      configuredOrigin,
    );
    shareUrl.searchParams.set("id", id);
    shareUrl.searchParams.set("pdf", "1");
    const pdf = await generateSelectablePdf(shareUrl.toString());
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
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
);
