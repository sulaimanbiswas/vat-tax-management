import dbConnect from "@/config/dbConnect";
import { getAccessTokenSecret } from "@/config/env";
import { PERMISSIONS } from "@/constants/permission";
import { ApiError } from "@/errors/api-error";
import { activeRolePopulate } from "@/modules/user/user.constants";
import User from "@/modules/user/user.model";
import { jwtVerify } from "jose";
import { isValidObjectId } from "mongoose";
import type { NextRequest } from "next/server";

const knownPermissions = new Set<string>(Object.values(PERMISSIONS));
const identityHeaders = [
  "x-user-id",
  "x-user-email",
  "x-user-type",
  "x-user-permissions",
];
const sessionError = () =>
  new ApiError(401, "Invalid or expired session. Please log in.");

export const clearIdentityHeaders = (headers: Headers) => {
  for (const header of identityHeaders) headers.delete(header);
};

export const authenticateRequest = async (request: NextRequest) => {
  clearIdentityHeaders(request.headers);
  const token = request.cookies.get("accessToken")?.value;
  if (!token) throw sessionError();
  const secret = new TextEncoder().encode(getAccessTokenSecret());
  const verified = await jwtVerify(token, secret, {
    algorithms: ["HS256"],
    issuer: "vds-tds",
    audience: "vds-tds-api",
    requiredClaims: ["exp", "iat", "userId", "sessionId"],
  }).catch(() => {
    throw sessionError();
  });
  const { userId, sessionId } = verified.payload;
  if (
    typeof userId !== "string" ||
    !isValidObjectId(userId) ||
    typeof sessionId !== "string"
  ) {
    throw sessionError();
  }

  await dbConnect();
  const user = await User.findOne({
    _id: userId,
    status: "active",
    sessionId,
    refreshTokenExpiry: { $gt: new Date() },
  })
    .select("email type role")
    .populate<{ role: { permissions: string[] } | null }>(activeRolePopulate)
    .lean();
  if (!user) throw sessionError();

  const permissions = (user.role?.permissions ?? []).filter((permission) =>
    knownPermissions.has(permission),
  );
  request.headers.set("x-user-id", userId);
  request.headers.set("x-user-email", user.email);
  request.headers.set("x-user-type", user.type);
  request.headers.set("x-user-permissions", permissions.join(","));
  return { sessionId };
};
