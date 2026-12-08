import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { ApiError } from "@/errors/api-error";
import { checkPermission } from "@/helpers/checkPermission";
import {
  isAllowedUploadKind,
  isUploadScope,
} from "@/modules/upload/upload.constants";
import { storeUploadedAsset } from "@/modules/upload/upload.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  await dbConnect();
  const formData = await request.formData();
  const file = formData.get("file");
  const scopeValue = String(formData.get("scope") || "");
  const kindValue = String(formData.get("kind") || "");

  if (!(file instanceof File)) throw new ApiError(400, "Select an image file");
  if (!isUploadScope(scopeValue))
    throw new ApiError(400, "Invalid upload area");
  if (!isAllowedUploadKind(scopeValue, kindValue)) {
    throw new ApiError(400, "Invalid asset type");
  }

  checkPermission(
    request,
    scopeValue === "user-assets"
      ? [PERMISSIONS.CREATE_USER, PERMISSIONS.UPDATE_USER]
      : scopeValue === "document-assets"
        ? [
            PERMISSIONS.UPDATE_DOCUMENT_SETTINGS,
            PERMISSIONS.UPDATE_COMPANY_SETTINGS,
            PERMISSIONS.UPDATE_VDS_TDS,
          ]
        : [
            PERMISSIONS.UPDATE_SITE_SETTINGS,
            PERMISSIONS.UPDATE_COMPANY_SETTINGS,
          ],
  );

  const data = await storeUploadedAsset(file, scopeValue, kindValue);
  return sendResponse({
    statusCode: 201,
    success: true,
    message: "Image uploaded successfully",
    data,
  });
});
