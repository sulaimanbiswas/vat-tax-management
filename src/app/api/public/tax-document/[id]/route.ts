import dbConnect from "@/config/dbConnect";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";

export const GET = catchAsync(
  async (
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    await dbConnect();
    const { id } = await params;
    const data = await taxDocumentServices.getPublicTaxDocumentById(id);
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Shared Tax document retrieved successfully",
      data,
    });
  },
);
