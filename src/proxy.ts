import { NextRequest, NextResponse } from "next/server";
import { clearIdentityHeaders } from "@/proxy/auth.proxy";

export default function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  clearIdentityHeaders(headers);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/api/:path*"],
};
