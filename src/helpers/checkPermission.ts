import { ApiError } from "@/errors/api-error";
import { NextRequest } from "next/server";

export const checkPermission = (
  request: NextRequest,
  requiredPermission: string[],
  throwError: boolean = true,
): boolean => {
  const permissionsHeader = request.headers.get("x-user-permissions");

  if (!permissionsHeader) {
    if (throwError) {
      throw new ApiError(403, "Access denied! No permissions found.");
    }
    return false;
  }

  const userPermissions = permissionsHeader.split(",");

  const hasPermission = requiredPermission.some((permission) =>
    userPermissions.includes(permission),
  );

  if (!hasPermission) {
    if (throwError) {
      throw new ApiError(
        403,
        "You don't have sufficient permission to perform this action.",
      );
    }
    return false;
  }

  return hasPermission;
};

export const checkDelegatedPermissions = (
  request: NextRequest,
  permissions: string[],
) => {
  if (
    permissions.some(
      (permission) => !checkPermission(request, [permission], false),
    )
  ) {
    throw new ApiError(
      403,
      "You can only manage permissions granted to your role.",
    );
  }
};
