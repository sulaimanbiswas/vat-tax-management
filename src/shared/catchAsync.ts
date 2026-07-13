import { NextRequest, NextResponse } from "next/server";
import { globalErrorHandler } from "./globalErrorHandler";

type RouteHandler<Context = any> = (
  request: NextRequest,
  context: Context,
) => Promise<NextResponse> | NextResponse;

export const catchAsync = <Context = any>(fn: RouteHandler<Context>) => {
  return async (
    request: NextRequest,
    context: Context,
  ): Promise<NextResponse> => {
    try {
      return await fn(request, context);
    } catch (error) {
      return globalErrorHandler(error);
    }
  };
};
