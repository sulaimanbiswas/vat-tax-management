import dbConnect from "@/config/dbConnect";
import { settingsPermissions } from "@/constants/settings-permissions";
import { ApiError } from "@/errors/api-error";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import supplierServices from "@/modules/supplier/supplier.service";
import {
  confirmPsrResetSchema,
  undoPsrResetSchema,
} from "@/modules/supplier/supplier.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

const checkAccess = (request: NextRequest) => {
  for (const permission of settingsPermissions.supplierPsr) {
    checkPermission(request, [permission]);
  }
};

export const GET = catchAsync(async (request: NextRequest) => {
  checkAccess(request);
  await dbConnect();
  const data = await supplierServices.getUndoablePsrResets();
  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Undoable supplier PSR resets retrieved",
    data,
  });
});

export const POST = withActivityLog(
  "RESET_OUTDATED_SUPPLIER_PSR",
  catchAsync(async (request: NextRequest) => {
    checkAccess(request);
    const confirmation = confirmPsrResetSchema.safeParse(
      await request.json().catch(() => undefined),
    );
    if (!confirmation.success) {
      throw new ApiError(400, 'Type "confirm" to reset supplier PSR.');
    }
    await dbConnect();

    const currentUserId = request.headers.get("x-user-id") || "";
    const result = await supplierServices.resetOutdatedPsr(currentUserId);

    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Supplier PSR reset completed",
      data: result,
    });
  }),
);

export const PATCH = withActivityLog(
  "UNDO_SUPPLIER_PSR_RESET",
  catchAsync(async (request: NextRequest) => {
    checkAccess(request);
    const { batchId } = undoPsrResetSchema.parse(await request.json());
    await dbConnect();
    const currentUserId = request.headers.get("x-user-id") || "";
    const data = await supplierServices.undoPsrReset(batchId, currentUserId);
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Supplier PSR reset undone",
      data,
    });
  }),
);
