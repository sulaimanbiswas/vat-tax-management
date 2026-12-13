import { timingSafeEqual } from "node:crypto";
import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import Role from "@/modules/role/role.model";
import User from "@/modules/user/user.model";
import { seedPasswordSchema } from "@/modules/auth/auth.validation";
import { z } from "zod";
import { catchPublicAsync } from "@/shared/catchAsync";
import sendResponse, { sendErrorResponse } from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchPublicAsync(async (request: NextRequest) => {
  const seedToken = process.env.SEED_TOKEN;
  const seedPassword = seedPasswordSchema.safeParse(process.env.SEED_ADMIN_PASSWORD);
  const seedEmail = z.string().trim().toLowerCase().email().max(254).safeParse(process.env.SEED_ADMIN_EMAIL);
  if (!seedToken || Buffer.byteLength(seedToken) < 32 || new Set(seedToken).size < 12 || !seedPassword.success || !seedEmail.success) {
    return sendErrorResponse({
      statusCode: 404,
      success: false,
      message: "Account setup is disabled",
    });
  }

  const supplied = Buffer.from(request.headers.get("x-seed-token") ?? "");
  const expected = Buffer.from(seedToken);
  if (
    supplied.length !== expected.length ||
    !timingSafeEqual(supplied, expected)
  ) {
    return sendErrorResponse({
      statusCode: 403,
      success: false,
      message: "Invalid account setup credentials",
    });
  }
  await dbConnect();

  const existingUser = await User.exists({
    $or: [{ type: "admin" }, { email: seedEmail.data }],
  }).setOptions({ skipIsDeleted: true });
  if (existingUser) {
    return sendErrorResponse({
      statusCode: 400,
      success: false,
      message: "Account setup has already been completed or the email is in use",
    });
  }

  const SuperAdminPermissions = Object.values(PERMISSIONS);

  let superAdminRole = await Role.findOne({ slug: "super-admin" });

  if (!superAdminRole) {
    superAdminRole = await Role.create({
      name: "Super Admin",
      permissions: SuperAdminPermissions,
      isDefault: true,
      level: 1,
    });
  } else {
    superAdminRole.permissions = SuperAdminPermissions;
    superAdminRole.isDefault = true;
    superAdminRole.level = 1;
    superAdminRole.status = "active";
    await superAdminRole.save();
  }

  const superAdminUser = await User.create({
    name: "Super Admin",
    email: seedEmail.data,
    phone: "1234567890",
    password: seedPassword.data,
    role: superAdminRole._id,
    gender: "other",
    type: "admin",
    status: "active",
  });

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Super admin role and user created successfully",
    data: {
      role: superAdminRole,
      user: {
        _id: superAdminUser._id,
        email: superAdminUser.email,
        type: superAdminUser.type,
      },
    },
  });
});
