import { ApiError } from "@/errors/api-error";
import { NextRequest } from "next/server";

export const checkPermission = (
  request: NextRequest,
  requiredPermission: string[],
): boolean => {
  const permissionsHeader = request.headers.get("x-user-permissions");

  if (!permissionsHeader) {
    throw new ApiError(403, "Access denied! No permissions found.");
  }

  const userPermissions = permissionsHeader.split(",");

  const hasPermission = requiredPermission.some((permission) =>
    userPermissions.includes(permission),
  );

  if (!hasPermission) {
    throw new ApiError(
      403,
      "You don't have sufficient permission to perform this action.",
    );
  }

  return hasPermission;
};
