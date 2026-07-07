import { NextRequest, NextResponse } from "next/server";
import { globalErrorHandler } from "./globalErrorHandler";

type RouteHandlerContext = {
  params?: Promise<Record<string, string | string[]>>;
};

type RouteHandler = (
  request: NextRequest,
  context: RouteHandlerContext,
) => Promise<NextResponse> | NextResponse;

export const catchAsync = (fn: RouteHandler) => {
  return async (
    request: NextRequest,
    context: RouteHandlerContext,
  ): Promise<NextResponse> => {
    try {
      return await fn(request, context);
    } catch (error) {
      return globalErrorHandler(error);
    }
  };
};
