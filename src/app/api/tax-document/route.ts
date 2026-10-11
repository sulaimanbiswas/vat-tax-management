import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import taxDocumentServices from "@/modules/tax-document/tax-document.service";
import { generateTaxDocumentSchema } from "@/modules/tax-document/tax-document.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.CREATE_TAX_DOCUMENT,
    PERMISSIONS.CREATE_VDS_TDS,
  ]);
  await dbConnect();
  const payload = await generateTaxDocumentSchema.parseAsync(
    await request.json(),
  );
  const userId = request.headers.get("x-user-id") || "";
  const canReadAll = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_VDS_TDS],
    false,
  );
  const data = await taxDocumentServices.generateTaxDocument(
    payload,
    userId,
    !canReadAll,
  );
  return sendResponse({
    statusCode: 201,
    success: true,
    message: "Tax document issued and saved successfully",
    data,
  });
});

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ALL_TAX_DOCUMENT,
    PERMISSIONS.READ_OWN_TAX_DOCUMENT,
    PERMISSIONS.READ_ALL_VDS_TDS,
    PERMISSIONS.READ_OWN_VDS_TDS,
  ]);
  await dbConnect();
  const page = Math.max(
    1,
    Number(request.nextUrl.searchParams.get("page")) || 1,
  );
  const limit = Math.min(
    100,
    Math.max(1, Number(request.nextUrl.searchParams.get("limit")) || 10),
  );
  const userId = request.headers.get("x-user-id") || "";
  const canReadAll = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_TAX_DOCUMENT, PERMISSIONS.READ_ALL_VDS_TDS],
    false,
  );
  const result = await taxDocumentServices.getTaxDocuments(
    page,
    limit,
    userId,
    canReadAll,
    request.nextUrl.searchParams.get("documentType") || undefined,
  );
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Generated tax documents retrieved successfully",
    data: result.data,
    meta: result.meta,
  });
});
