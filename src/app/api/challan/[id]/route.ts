import { NextRequest } from "next/server";
import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { ApiError } from "@/errors/api-error";
import Challan from "@/modules/challan/challan.model";
import {
  createChallan,
  deleteChallan,
} from "@/modules/challan/challan.service";
import {
  challanIdSchema,
  challanRevisionSchema,
  updateChallanSchema,
} from "@/modules/challan/challan.validation";

const scope = (request: NextRequest, permission: string) => {
  checkPermission(request, [permission]);
  checkPermission(request, [
    PERMISSIONS.READ_ALL_VDS_TDS,
    PERMISSIONS.READ_OWN_VDS_TDS,
  ]);
  return {
    userId: request.headers.get("x-user-id") || "",
    canReadAll: checkPermission(request, [PERMISSIONS.READ_ALL_VDS_TDS], false),
  };
};

export const GET = catchAsync(
  async (
    request: NextRequest,
    context: { params: Promise<{ id: string }> },
  ) => {
    const { userId, canReadAll } = scope(request, PERMISSIONS.UPDATE_CHALLAN);
    const id = challanIdSchema.parse((await context.params).id);
    await dbConnect();
    const data = await Challan.findOne({
      _id: id,
      ...(canReadAll ? {} : { createdBy: userId }),
    }).lean();
    if (!data) throw new ApiError(404, "Challan not found");

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Challan retrieved",
      data,
    });
  },
);

export const PATCH = withActivityLog(
  "UPDATE_CHALLAN",
  catchAsync(
    async (
      request: NextRequest,
      context: { params: Promise<{ id: string }> },
    ) => {
      const { userId, canReadAll } = scope(request, PERMISSIONS.UPDATE_CHALLAN);
      const id = challanIdSchema.parse((await context.params).id);
      const { revision, ...payload } = updateChallanSchema.parse(
        await request.json(),
      );
      await dbConnect();
      const data = await createChallan(payload, userId, canReadAll, {
        id,
        revision,
      });
      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Challan updated successfully",
        data,
      });
    },
  ),
);

export const DELETE = withActivityLog(
  "DELETE_CHALLAN",
  catchAsync(
    async (
      request: NextRequest,
      context: { params: Promise<{ id: string }> },
    ) => {
      const { userId, canReadAll } = scope(request, PERMISSIONS.DELETE_CHALLAN);
      const id = challanIdSchema.parse((await context.params).id);
      const { revision } = challanRevisionSchema.parse(await request.json());
      await dbConnect();
      const data = await deleteChallan(id, revision, userId, canReadAll);
      return sendResponse({
        statusCode: 200,
        success: true,
        message: "Challan deleted successfully",
        data,
      });
    },
  ),
);
