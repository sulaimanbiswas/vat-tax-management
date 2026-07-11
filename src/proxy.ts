import { NextRequest, NextResponse } from "next/server";
import { authProxy } from "@/proxy/auth.proxy";

const authRoutes = [
  "/api/auth/me",
  "/api/users",
  "/api/roles",
  "/api/permissions",
];

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  if (isAuthRoute) {
    return await authProxy(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/api/:path*"],
};
