import { readStoredAsset } from "@/modules/upload/upload.service";
import { catchPublicAsync } from "@/shared/catchAsync";
import { NextRequest, NextResponse } from "next/server";
import { authenticateRequest } from "@/proxy/auth.proxy";
import { checkPermission } from "@/helpers/checkPermission";
import { PERMISSIONS } from "@/constants/permission";
import { settingsPermissions } from "@/constants/settings-permissions";

export const GET = catchPublicAsync(
  async (
    request: NextRequest,
    { params }: { params: Promise<{ scope: string; filename: string }> },
  ) => {
    const { scope, filename } = await params;
    if (scope === "document-assets" || scope === "user-assets") {
      await authenticateRequest(request);
      checkPermission(
        request,
        scope === "document-assets"
          ? settingsPermissions.document.view
          : [
              PERMISSIONS.READ_USER,
              PERMISSIONS.CREATE_USER,
              PERMISSIONS.UPDATE_USER,
            ],
      );
    }
    const asset = await readStoredAsset(scope, filename);
    return new NextResponse(new Uint8Array(asset.buffer), {
      status: 200,
      headers: {
        "Content-Type": asset.contentType,
        "Content-Length": String(asset.buffer.length),
        "Cache-Control":
          scope === "site-assets"
            ? "public, max-age=31536000, immutable"
            : "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
);
