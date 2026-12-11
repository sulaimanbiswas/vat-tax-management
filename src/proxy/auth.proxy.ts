import dbConnect from "@/config/dbConnect";
import ENV from "@/config/env";
import { PERMISSIONS } from "@/constants/permission";
import { activeRolePopulate } from "@/modules/user/user.constants";
import User from "@/modules/user/user.model";
import { globalErrorHandler } from "@/shared/globalErrorHandler";
import { jwtVerify } from "jose";
import { isValidObjectId } from "mongoose";
import { NextRequest, NextResponse } from "next/server";

const knownPermissions = new Set<string>(Object.values(PERMISSIONS));

const unauthorized = () =>
  NextResponse.json(
    {
      statusCode: 401,
      success: false,
      message: "Invalid or expired session. Please log in.",
    },
    { status: 401 },
  );

export const authProxy = async (request: NextRequest, baseHeaders: Headers) => {
  const impersonateToken = request.headers.get("x-impersonate-token");
  const token = impersonateToken ?? request.cookies.get("accessToken")?.value;
  const secret = impersonateToken
    ? ENV.JWT_IMPERSONATE_TOKEN_SECRET
    : ENV.JWT_ACCESS_TOKEN_SECRET;
  if (!token || !secret) return unauthorized();

  let userId: string;
  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
    );
    if (
      typeof payload.userId !== "string" ||
      !isValidObjectId(payload.userId)
    ) {
      return unauthorized();
    }
    userId = payload.userId;
  } catch {
    return unauthorized();
  }

  try {
    await dbConnect();
    const user = await User.findOne({ _id: userId, status: "active" })
      .select("email type role")
      .populate<{ role: { permissions: string[] } | null }>(activeRolePopulate)
      .lean();
    if (!user) return unauthorized();

    const requestHeaders = new Headers(baseHeaders);
    requestHeaders.set("x-user-id", userId);
    requestHeaders.set("x-user-email", user.email);
    requestHeaders.set("x-user-type", user.type);
    const permissions = (user.role?.permissions ?? []).filter((permission) =>
      knownPermissions.has(permission),
    );
    requestHeaders.set("x-user-permissions", permissions.join(","));

    return NextResponse.next({ request: { headers: requestHeaders } });
  } catch (error) {
    return globalErrorHandler(error);
  }
};
