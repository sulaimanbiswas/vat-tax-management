import { timingSafeEqual } from "node:crypto";
import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import Role from "@/modules/role/role.model";
import User from "@/modules/user/user.model";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse, { sendErrorResponse } from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  const seedToken = process.env.SEED_TOKEN;
  const seedPassword = process.env.SEED_ADMIN_PASSWORD;
  if (!seedToken || !seedPassword) {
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

  const searchParams = request.nextUrl.searchParams;
  const reseed = searchParams.get("reseed");

  const superAdminEmail = "superadmin@example.com";
  const superAdminPassword = seedPassword;

  const isSuperAdminRoleExists = await Role.exists({ slug: "super-admin" });
  const isSuperAdminUserExists = await User.exists({ email: superAdminEmail });

  if (isSuperAdminRoleExists && isSuperAdminUserExists && reseed !== "true") {
    return sendErrorResponse({
      statusCode: 400,
      success: false,
      message: "Super admin role and user already exist",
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

  let superAdminUser = await User.findOne({ email: superAdminEmail }).select(
    "-password -refreshToken",
  );

  if (!superAdminUser) {
    superAdminUser = await User.create({
      name: "Super Admin",
      email: superAdminEmail,
      phone: "1234567890",
      password: superAdminPassword,
      role: superAdminRole._id,
      gender: "other",
      type: "admin",
      status: "active",
    });
  } else {
    superAdminUser.role = superAdminRole._id;
    superAdminUser.type = "admin";
    superAdminUser.status = "active";
    await superAdminUser.save();
  }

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
