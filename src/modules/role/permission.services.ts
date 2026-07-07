import { PERMISSIONS } from "@/constants/permission";
import Role from "./role.model";
import { ApiError } from "@/errors/api-error";

const getAllPermissions = (): string[] => {
  return Object.values(PERMISSIONS);
};

const getPermissionsByRoleIds = async (
  roleIds: string[],
): Promise<string[]> => {
  if (!roleIds || roleIds.length === 0) {
    return [];
  }

  const roles = await Role.find({
    status: "active",
    _id: { $in: roleIds },
  });

  if (!roles || roles.length === 0) {
    throw new ApiError(404, "No active roles found for the provided role IDs");
  }

  const permissions = new Set<string>();

  roles.forEach((role) => {
    if (role.permissions && Array.isArray(role.permissions)) {
      role.permissions.forEach((permission) => permissions.add(permission));
    }
  });

  return Array.from(permissions);
};

const PermissionService = {
  getAllPermissions,
  getPermissionsByRoleIds,
};

export default PermissionService;
