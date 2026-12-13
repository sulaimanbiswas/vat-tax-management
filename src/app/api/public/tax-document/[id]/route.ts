import dbConnect from "@/config/dbConnect";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { catchPublicAsync } from "@/shared/catchAsync";
import { NextRequest, NextResponse } from "next/server";

export const GET = catchPublicAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();
    const { id } = await params;
    const data = await taxDocumentServices.getPublicTaxDocumentById(
      id,
      request,
    );
    return NextResponse.json(
      {
        statusCode: 200,
        success: true,
        message: "Tax document retrieved successfully",
        data,
      },
      {
        headers: {
          "Cache-Control": "private, no-store",
          "Referrer-Policy": "no-referrer",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  },
);
