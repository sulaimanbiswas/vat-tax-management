import dbConnect from "@/config/dbConnect";
import { PERMISSIONS } from "@/constants/permission";
import Role from "@/modules/role/role.model";
import User from "@/modules/user/user.model";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse, { sendErrorResponse } from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const GET = catchAsync(async (request: NextRequest) => {
  await dbConnect();

  const searchParams = request.nextUrl.searchParams;
  const reseed = searchParams.get("reseed");

  const superAdminEmail = "superadmin@example.com";
  const superAdminPassword = "password";

  const isSuperAdminRoleExists = await Role.exists({ slug: "super-admin" });
  const isSuperAdminUserExists = await User.exists({ email: superAdminEmail });

  if (isSuperAdminRoleExists && isSuperAdminUserExists && reseed !== "true") {
    return sendErrorResponse({
      statusCode: 400,
      success: false,
      message: "Super admin role and user already exist",
    });
  }

  const SuperAdminPermissions = [
    PERMISSIONS.CREATE_ROLE,
    PERMISSIONS.READ_ROLE,
    PERMISSIONS.UPDATE_ROLE,
    PERMISSIONS.SOFT_DELETE_ROLE,
    PERMISSIONS.READ_TRASHED_ROLE,
    PERMISSIONS.RESTORE_ROLE,
    PERMISSIONS.DELETE_ROLE,

    PERMISSIONS.CREATE_USER,
    PERMISSIONS.READ_USER,
    PERMISSIONS.UPDATE_USER,
    PERMISSIONS.SOFT_DELETE_USER,
    PERMISSIONS.READ_TRASHED_USER,
    PERMISSIONS.RESTORE_USER,
    PERMISSIONS.DELETE_USER,
    PERMISSIONS.LOGIN_AS_USER,

    PERMISSIONS.CREATE_SUPPLIER,
    PERMISSIONS.READ_ALL_SUPPLIER,
    PERMISSIONS.READ_OWN_SUPPLIER,
    PERMISSIONS.UPDATE_SUPPLIER,
    PERMISSIONS.SOFT_DELETE_SUPPLIER,
    PERMISSIONS.READ_TRASHED_SUPPLIER,
    PERMISSIONS.RESTORE_SUPPLIER,
    PERMISSIONS.DELETE_SUPPLIER,

    PERMISSIONS.READ_VAT_CODE,
    PERMISSIONS.CREATE_VAT_CODE,
    PERMISSIONS.UPDATE_VAT_CODE,
    PERMISSIONS.SOFT_DELETE_VAT_CODE,
    PERMISSIONS.READ_TRASHED_VAT_CODE,
    PERMISSIONS.RESTORE_VAT_CODE,
    PERMISSIONS.DELETE_VAT_CODE,

    PERMISSIONS.CREATE_VDS_TDS,
    PERMISSIONS.READ_ALL_VDS_TDS,
    PERMISSIONS.READ_OWN_VDS_TDS,
    PERMISSIONS.UPDATE_VDS_TDS,
    PERMISSIONS.SOFT_DELETE_VDS_TDS,
    PERMISSIONS.READ_TRASHED_VDS_TDS,
    PERMISSIONS.RESTORE_VDS_TDS,
    PERMISSIONS.DELETE_VDS_TDS,
    PERMISSIONS.UPDATE_CHALLAN,
    PERMISSIONS.DELETE_CHALLAN,

    PERMISSIONS.READ_ALL_TAX_DOCUMENT,
    PERMISSIONS.READ_OWN_TAX_DOCUMENT,
    PERMISSIONS.CREATE_TAX_DOCUMENT,

    PERMISSIONS.READ_COMPANY_SETTINGS,
    PERMISSIONS.UPDATE_COMPANY_SETTINGS,
    PERMISSIONS.READ_SITE_SETTINGS,
    PERMISSIONS.UPDATE_SITE_SETTINGS,
    PERMISSIONS.READ_DOCUMENT_SETTINGS,
    PERMISSIONS.UPDATE_DOCUMENT_SETTINGS,

    PERMISSIONS.READ_ALL_LOGIN_HISTORY,
    PERMISSIONS.UPDATE_LOGIN_HISTORY,

    PERMISSIONS.READ_ALL_ACTIVITY_LOG,
  ];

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
      user: superAdminUser,
    },
  });
});
