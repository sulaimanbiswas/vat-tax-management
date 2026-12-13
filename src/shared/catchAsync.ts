import { NextRequest, NextResponse } from "next/server";
import { globalErrorHandler } from "./globalErrorHandler";
import { authenticateRequest, clearIdentityHeaders } from "@/proxy/auth.proxy";
import { ApiError } from "@/errors/api-error";
import ENV from "@/config/env";

type RouteHandler<Context = any> = (
  request: NextRequest,
  context: Context,
) => Promise<NextResponse> | NextResponse;

const wrapRoute = <Context = any>(
  fn: RouteHandler<Context>,
  authenticated: boolean,
) => {
  return async (
    request: NextRequest,
    context: Context,
  ): Promise<NextResponse> => {
    try {
      clearIdentityHeaders(request.headers);
      const origin = request.headers.get("origin");
      if (origin && !["GET", "HEAD", "OPTIONS"].includes(request.method)) {
        const appOrigin =
          (ENV.APP_URL && URL.parse(ENV.APP_URL)?.origin) ||
          request.nextUrl.origin;
        if (origin !== appOrigin)
          throw new ApiError(403, "Invalid request origin");
      }
      if (authenticated) await authenticateRequest(request);
      return await fn(request, context);
    } catch (error) {
      return globalErrorHandler(error);
    }
  };
};

export const catchAsync = <Context = any>(fn: RouteHandler<Context>) =>
  wrapRoute(fn, true);
export const catchPublicAsync = <Context = any>(fn: RouteHandler<Context>) =>
  wrapRoute(fn, false);
