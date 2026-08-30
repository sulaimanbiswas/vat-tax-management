import { NextRequest, NextResponse } from "next/server";
import { authProxy } from "@/proxy/auth.proxy";
import { UAParser } from "ua-parser-js";

const authRoutes = [
  "/api/activity-log",
  "/api/auth/me",
  "/api/login-history",
  "/api/permission",
  "/api/role",
  "/api/supplier",
  "/api/user",
  "/api/vat-code",
  "/api/vds-tds",
  "/api/tax-document",
  "/api/company-settings",
  "/api/site-settings",
  "/api/document-settings",
  "/api/dashboard",
  "/api/asset-upload",
];

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const baseHeaders = new Headers(request.headers);

  const uaString = request.headers.get("user-agent") || "Unknown Device";
  const parser = new UAParser(uaString);
  const browser = parser.getBrowser().name || "Unknown Browser";
  const os = parser.getOS().name || "Unknown OS";
  const ipAddress =
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "Unknown IP";

  baseHeaders.set("x-device-browser", browser);
  baseHeaders.set("x-device-os", os);
  baseHeaders.set("x-device-ip", ipAddress);
  baseHeaders.set("x-device-ua", uaString);

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  if (isAuthRoute) {
    return await authProxy(request, baseHeaders);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
