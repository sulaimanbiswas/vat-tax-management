import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/config/dbConnect";
import ENV from "@/config/env";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { ApiError } from "@/errors/api-error";
import VdsTds from "@/modules/vds-tds/vds-tds.model";
import { vdsTdsFilterableFields } from "@/modules/vds-tds/vds-tds.constants";
import {
  buildExportQuery,
  createExportWorkbook,
} from "@/modules/vds-tds/vds-tds-export";
import { catchAsync } from "@/shared/catchAsync";
import { enforceRateLimit } from "@/modules/auth/auth.service";

export const runtime = "nodejs";

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [
    PERMISSIONS.READ_ALL_VDS_TDS,
    PERMISSIONS.READ_OWN_VDS_TDS,
  ]);
  const userId = request.headers.get("x-user-id");
  if (!userId) throw new ApiError(401, "Authentication required");
  const canReadAll = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_VDS_TDS],
    false,
  );
  const timezone = ENV.TIMEZONE || "Asia/Dhaka";
  const query = buildExportQuery(
    pick(request.nextUrl.searchParams, vdsTdsFilterableFields),
    timezone,
    canReadAll ? undefined : userId,
  );
  await dbConnect();
  await enforceRateLimit(`assessment-export:${userId}`, 5, 60_000);
  const maxExportRows = 5_000;
  const records = await VdsTds.find(query)
    .select("+isDeleted")
    .populate({
      path: "supplierId",
      select: "tinNumber",
      options: { skipIsDeleted: true },
    })
    .populate({
      path: "vatCodeId",
      select: "serviceCode serviceName section",
      options: { skipIsDeleted: true },
    })
    .populate({
      path: "createdBy",
      select: "name",
      options: { skipIsDeleted: true },
    })
    .populate({
      path: "updatedBy",
      select: "name",
      options: { skipIsDeleted: true },
    })
    .populate({
      path: "deletedBy",
      select: "name",
      options: { skipIsDeleted: true },
    })
    .sort({ invoiceDate: 1, createdAt: 1, _id: 1 })
    .limit(maxExportRows + 1)
    .maxTimeMS(5_000)
    .lean<Record<string, unknown>[]>();
  if (records.length > maxExportRows) {
    throw new ApiError(
      400,
      "Use a narrower filter to export at most 5,000 assessments.",
    );
  }
  const buffer = await createExportWorkbook(
    records,
    Object.keys(VdsTds.schema.paths),
    timezone,
  );
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="VDS-TDS-Assessments.xlsx"',
      "Cache-Control": "no-store",
    },
  });
});
