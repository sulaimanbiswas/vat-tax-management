import { createHash } from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import dbConnect from "@/config/dbConnect";
import ENV, { accessTokenLifetime, refreshTokenLifetime } from "@/config/env";
import User from "@/modules/user/user.model";

export function isSecureRequest(request: NextRequest): boolean {
  if (request.nextUrl.protocol === "https:") return true;

  const forwardedProto = request.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim()
    .toLowerCase();
  if (forwardedProto) return forwardedProto === "https";

  return Boolean(ENV.APP_URL && URL.parse(ENV.APP_URL)?.protocol === "https:");
}

export async function setAuthCookies(
  request: NextRequest,
  {
    accessToken,
    refreshToken,
    refreshMaxAge = refreshTokenLifetime,
  }: {
    accessToken: string;
    refreshToken: string;
    refreshMaxAge?: number;
  },
) {
  const cookieStore = await cookies();
  const secure = isSecureRequest(request);

  cookieStore.set("accessToken", accessToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    maxAge: Math.min(accessTokenLifetime, refreshMaxAge),
    path: "/",
  });

  cookieStore.set("refreshToken", refreshToken, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    maxAge: refreshMaxAge,
    path: "/",
  });
}

export function activeRefreshSessionFilter(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;

  return {
    refreshToken: createHash("sha256").update(token).digest("hex"),
    status: "active" as const,
    refreshTokenExpiry: { $gt: new Date() },
    sessionId: { $exists: true },
  };
}

export async function hasActiveSession() {
  const token = (await cookies()).get("refreshToken")?.value;
  const filter = token && activeRefreshSessionFilter(token);
  if (!filter) return false;

  await dbConnect();
  const user = await User.findOne(filter, { sessionId: 1 }).lean();
  return Boolean(user?.sessionId);
}
