import { readStoredAsset } from "@/modules/upload/upload.service";
import { catchAsync } from "@/shared/catchAsync";
import { NextResponse } from "next/server";

export const GET = catchAsync(
  async (
    _request: Request,
    { params }: { params: Promise<{ scope: string; filename: string }> },
  ) => {
    const { scope, filename } = await params;
    const asset = await readStoredAsset(scope, filename);
    return new NextResponse(new Uint8Array(asset.buffer), {
      status: 200,
      headers: {
        "Content-Type": asset.contentType,
        "Content-Length": String(asset.buffer.length),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  },
);
