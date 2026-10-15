import { NextRequest, NextResponse } from "next/server";
import { authProxy } from "@/proxy/auth.proxy";
import { getTrackingInfo } from "@/helpers/getTrackingInfo";

const protectedApiRoutes = [
  "/api/activity-log",
  "/api/auth/me",
  "/api/login-history",
  "/api/permission",
  "/api/role",
  "/api/supplier",
  "/api/user",
  "/api/vat-code",
  "/api/vds-tds",
  "/api/challan",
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

  const trackingInfo = getTrackingInfo(request);

  baseHeaders.set("x-device-browser", trackingInfo.browser);
  baseHeaders.set("x-device-os", trackingInfo.os);
  baseHeaders.set("x-device-device", trackingInfo.device);
  baseHeaders.set("x-device-ip", trackingInfo.ipAddress);
  baseHeaders.set("x-device-ua", trackingInfo.userAgent);

  const isProtectedApiRoute = protectedApiRoutes.some((route) =>
    pathname.startsWith(route),
  );

  if (isProtectedApiRoute) {
    return await authProxy(request, baseHeaders);
  }

  return NextResponse.next({
    request: {
      headers: baseHeaders,
    },
  });
}

export const config = {
  matcher: ["/api/:path*"],
};
