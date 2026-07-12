import ENV from "@/config/env";
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export const authProxy = async (request: NextRequest, baseHeaders: Headers) => {
  try {
    const secret = new TextEncoder().encode(ENV.JWT_ACCESS_TOKEN_SECRET!);

    const impersonateToken = request.headers.get("x-impersonate-token");

    if (impersonateToken) {
      try {
        const verifySecret = new TextEncoder().encode(
          ENV.JWT_IMPERSONATE_TOKEN_SECRET || ENV.JWT_ACCESS_TOKEN_SECRET!,
        );
        const { payload } = await jwtVerify(impersonateToken, verifySecret);

        const userRole = payload.role as any;
        let allPermissions: string[] = [];

        if (
          userRole &&
          typeof userRole === "object" &&
          userRole.permissions &&
          Array.isArray(userRole.permissions)
        ) {
          allPermissions = [...userRole.permissions];
        }

        const requestHeaders = new Headers(baseHeaders);
        requestHeaders.set("x-user-id", payload.userId as string);
        requestHeaders.set("x-user-email", payload.email as string);
        requestHeaders.set("x-user-type", payload.type as string);
        requestHeaders.set("x-user-role", userRole?.name || "");
        requestHeaders.set("x-user-permissions", allPermissions.join(","));

        return NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        });
      } catch (impError) {
        console.error("Impersonate token failed in proxy:", impError);
      }
    }

    const token = request.cookies.get("accessToken")?.value;

    if (!token) {
      return NextResponse.json(
        {
          statusCode: 401,
          success: false,
          message: "Unauthorized Access. Please login first.",
        },
        { status: 401 },
      );
    }

    const { payload } = await jwtVerify(token, secret);

    const userRole = payload.role as any;
    let allPermissions: string[] = [];

    if (
      userRole &&
      typeof userRole === "object" &&
      userRole.permissions &&
      Array.isArray(userRole.permissions)
    ) {
      allPermissions = [...userRole.permissions];
    }

    const requestHeaders = new Headers(baseHeaders);
    requestHeaders.set("x-user-id", payload.userId as string);
    requestHeaders.set("x-user-email", payload.email as string);
    requestHeaders.set("x-user-type", payload.type as string);
    requestHeaders.set("x-user-role", userRole?.name || "");
    requestHeaders.set("x-user-permissions", allPermissions.join(","));

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        statusCode: 401,
        success: false,
        message: "Invalid or expired token. Please login again.",
        error: error as Error,
      },
      { status: 401 },
    );
  }
};
