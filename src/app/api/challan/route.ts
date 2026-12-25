import { boundedInteger, literalSearch } from "@/helpers/paginationHelper";
import { NextRequest } from "next/server";
import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import Challan from "@/modules/challan/challan.model";
import VdsTds from "@/modules/vds-tds/vds-tds.model";
import { createChallan } from "@/modules/challan/challan.service";
import {
  createChallanSchema,
  challanIdSchema,
} from "@/modules/challan/challan.validation";
import { ApiError } from "@/errors/api-error";

const readPermissions = [
  PERMISSIONS.READ_ALL_VDS_TDS,
  PERMISSIONS.READ_OWN_VDS_TDS,
];
export const POST = withActivityLog(
  "CREATE_CHALLAN",
  catchAsync(async (request: NextRequest) => {
    checkPermission(request, [PERMISSIONS.CREATE_VDS_TDS]);
    checkPermission(request, readPermissions);
    const payload = createChallanSchema.parse(await request.json());
    await dbConnect();
    const data = await createChallan(
      payload,
      request.headers.get("x-user-id") || "",
      checkPermission(request, [PERMISSIONS.READ_ALL_VDS_TDS], false),
    );
    return sendResponse({
      statusCode: 201,
      success: true,
      message: "Challan saved and linked successfully",
      data,
    });
  }),
);

export const GET = catchAsync(async (request: NextRequest) => {
  checkPermission(request, readPermissions);
  await dbConnect();
  const canReadAll = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_VDS_TDS],
    false,
  );
  const owner = canReadAll
    ? {}
    : { createdBy: request.headers.get("x-user-id") || "" };
  const params = request.nextUrl.searchParams;
  const page = boundedInteger(params.get("page"), 1, 10_000);
  const limit = 25;
  const taxType = params.get("taxType") === "vds" ? "vds" : "tds";
  const search = (params.get("search") || "")
    .slice(0, 100)
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (params.get("mode") === "eligible") {
    const editingId = params.get("editingId")
      ? challanIdSchema.parse(params.get("editingId"))
      : undefined;
    if (editingId && !(await Challan.exists({ _id: editingId, ...owner })))
      throw new ApiError(404, "Challan not found");
    const linked = await Challan.distinct("records.sourceRecordId", {
      taxType,
      ...(editingId ? { _id: { $ne: editingId } } : {}),
    });
    const query = {
      ...owner,
      status: "finalized" as const,
      isDeleted: { $ne: true },
      _id: { $nin: linked },
      [taxType === "tds" ? "tdsAmount" : "vdsAmount"]: { $gt: 0 },
      ...(search
        ? {
            $or: ["supplierName", "invoiceNo"].map((field) => ({
              [field]: { $regex: literalSearch(search), $options: "i" },
            })),
          }
        : {}),
    };
    const [data, total] = await Promise.all([
      VdsTds.find(query)
        .select("supplierName invoiceNo invoiceDate tdsAmount vdsAmount")
        .sort({ invoiceDate: -1, _id: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      VdsTds.countDocuments(query),
    ]);
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Eligible assessments",
      data,
      meta: { page, limit, total },
    });
  }
  const query = {
    ...owner,
    ...(search
      ? { number: { $regex: literalSearch(search), $options: "i" } }
      : {}),
  };
  const [data, total] = await Promise.all([
    Challan.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Challan.countDocuments(query),
  ]);
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Challans retrieved",
    data,
    meta: { page, limit, total },
  });
});
