import { PERMISSIONS } from "@/constants/permission";
import { settingsPermissions } from "@/constants/settings-permissions";
import { ApiError } from "@/errors/api-error";
import { checkPermission } from "@/helpers/checkPermission";
import {
  isAllowedUploadKind,
  isUploadScope,
} from "@/modules/upload/upload.constants";
import {
  MAX_IMAGE_BYTES,
  storeUploadedAsset,
} from "@/modules/upload/upload.service";
import { enforceRateLimit } from "@/modules/auth/auth.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

const maxMultipartBytes = MAX_IMAGE_BYTES + 16 * 1024;
const uploadPermissions = [
  PERMISSIONS.CREATE_USER,
  PERMISSIONS.UPDATE_USER,
  settingsPermissions.document.update,
  settingsPermissions.site.update,
];

export const POST = catchAsync(async (request: NextRequest) => {
  checkPermission(request, uploadPermissions);
  const userId = request.headers.get("x-user-id")!;
  await enforceRateLimit(`upload:${userId}`, 30, 60 * 60 * 1000);
  if (Number(request.headers.get("content-length")) > maxMultipartBytes) {
    throw new ApiError(413, "Upload is too large");
  }
  const contentType = request.headers.get("content-type");
  const reader = request.body?.getReader();
  if (
    !contentType?.toLowerCase().startsWith("multipart/form-data;") ||
    !reader
  ) {
    throw new ApiError(400, "Send a multipart image upload");
  }
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxMultipartBytes)
        throw new ApiError(413, "Upload is too large");
      chunks.push(value);
    }
  } finally {
    if (size > maxMultipartBytes) await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
  const body = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const formData = await new Response(body, {
    headers: { "Content-Type": contentType },
  })
    .formData()
    .catch(() => {
      throw new ApiError(400, "Invalid multipart image upload");
    });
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
        ? [settingsPermissions.document.update]
        : [settingsPermissions.site.update],
  );

  await enforceRateLimit("upload:daily", 300, 24 * 60 * 60 * 1000);
  const data = await storeUploadedAsset(file, scopeValue, kindValue);
  return sendResponse({
    statusCode: 201,
    success: true,
    message: "Image uploaded successfully",
    data,
  });
});
