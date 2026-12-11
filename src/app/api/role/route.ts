import dbConnect from "@/config/dbConnect";
import { paginationFields } from "@/constants/paginationFields";
import { PERMISSIONS } from "@/constants/permission";
import {
  checkDelegatedPermissions,
  checkPermission,
} from "@/helpers/checkPermission";
import pick from "@/helpers/pick";
import { roleFilterableFields } from "@/modules/role/role.constants";
import roleServices from "@/modules/role/role.service";
import RoleValidation from "@/modules/role/role.validation";
import { catchAsync } from "@/shared/catchAsync";
import sendResponse from "@/shared/sendResponse";
import { NextRequest } from "next/server";

export const POST = catchAsync(async (request: NextRequest) => {
  checkPermission(request, [PERMISSIONS.CREATE_ROLE]);

  await dbConnect();

  const body = await request.json();

  const validatedData =
    await RoleValidation.createRoleZodSchema.parseAsync(body);
  checkDelegatedPermissions(request, validatedData.permissions);

  const result = await roleServices.createRole(validatedData);

  return sendResponse({
    statusCode: 201,
    success: true,
    message: "Role created successfully",
    data: result.data,
  });
});

export const GET = catchAsync(async (request: NextRequest) => {
  const searchParams = request.nextUrl.searchParams;
  const assignable = searchParams.get("assignable") === "true";
  checkPermission(
    request,
    assignable
      ? [PERMISSIONS.CREATE_USER, PERMISSIONS.UPDATE_USER]
      : [PERMISSIONS.READ_ROLE],
  );
  await dbConnect();

  const filters = pick(searchParams, roleFilterableFields);

  const paginationOptions = pick(searchParams, paginationFields);

  const result = await roleServices.getAllRoles(
    filters,
    paginationOptions,
    assignable
      ? (request.headers.get("x-user-permissions") ?? "").split(",")
      : undefined,
  );

  return sendResponse({
    statusCode: 200,
    success: true,
    message: "Roles retrieved successfully",
    meta: result.meta,
    data: result.data,
  });
});
