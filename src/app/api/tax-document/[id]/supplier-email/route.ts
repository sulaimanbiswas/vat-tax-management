import { z } from "zod";
import type { NextRequest } from "next/server";
import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import { checkPermission } from "@/helpers/checkPermission";
import { withActivityLog } from "@/helpers/withActivityLog";
import { enforceRateLimit } from "@/modules/auth/auth.service";
import {
  getMushakEmailRecipient,
  sendMushakToSupplier,
} from "@/modules/tax-document/supplier-delivery.service";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";

export const maxDuration = 120;
type Context = { params: Promise<{ id: string }> };

const getScope = (request: NextRequest) => {
  checkPermission(request, [PERMISSIONS.CREATE_TAX_DOCUMENT]);
  const canReadAll = checkPermission(
    request,
    [PERMISSIONS.READ_ALL_TAX_DOCUMENT],
    false,
  );
  if (!canReadAll)
    checkPermission(request, [PERMISSIONS.READ_OWN_TAX_DOCUMENT]);
  const userId = request.headers.get("x-user-id")!;
  return { userId, ownerId: canReadAll ? undefined : userId };
};

export const GET = catchAsync(
  async (request: NextRequest, { params }: Context) => {
    const { ownerId } = getScope(request);
    await dbConnect();
    const { id } = await params;
    const data = await getMushakEmailRecipient(id, ownerId);
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Supplier recipient loaded",
      data,
    });
  },
);

export const POST = withActivityLog(
  "SEND_SUPPLIER_MUSHAK_EMAIL",
  catchAsync(async (request: NextRequest, { params }: Context) => {
    const { userId, ownerId } = getScope(request);
    const { email } = z
      .object({ email: z.email() })
      .strict()
      .parse(await request.json());
    await dbConnect();
    await enforceRateLimit(`supplier-certificate-email:${userId}`, 25, 60_000);
    const { id } = await params;
    const data = await sendMushakToSupplier(
      id,
      email,
      userId,
      ownerId,
      request,
    );
    return sendResponse({
      statusCode: 200,
      success: true,
      message: "Certificate accepted by the mail server",
      data,
    });
  }),
);
