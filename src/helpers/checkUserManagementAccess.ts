import { ApiError } from "@/errors/api-error";
import Role from "@/modules/role/role.model";
import User from "@/modules/user/user.model";
import { isValidObjectId, type Types } from "mongoose";
import { NextRequest } from "next/server";
import { checkDelegatedPermissions } from "./checkPermission";

export const checkAccountType = (request: NextRequest, type?: string) => {
  if (type === "admin" && request.headers.get("x-user-type") !== "admin") {
    throw new ApiError(
      403,
      "Only administrators can manage administrator accounts.",
    );
  }
};

export const checkAssignableRole = async (
  request: NextRequest,
  roleId: string,
) => {
  if (!isValidObjectId(roleId)) throw new ApiError(400, "Invalid role");
  const role = await Role.findOne({ _id: roleId, status: { $ne: "inactive" } })
    .select("permissions")
    .lean();
  if (!role) throw new ApiError(400, "Select an active role.");
  checkDelegatedPermissions(request, role.permissions);
};

export const checkManagedUser = async (
  request: NextRequest,
  id: string,
  includeTrashed = false,
) => {
  const user = await User.findById(id)
    .setOptions({ skipIsDeleted: includeTrashed })
    .select("type role email status")
    .populate<{ role: { _id: Types.ObjectId; permissions: string[] } | null }>({
      path: "role",
      select: "permissions",
      options: { skipIsDeleted: true },
    })
    .lean();
  if (!user) throw new ApiError(404, "User not found");
  checkAccountType(request, user.type);
  checkDelegatedPermissions(request, user.role?.permissions ?? []);
  return user;
};
