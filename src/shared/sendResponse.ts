import { IApiResponse, IErrorResponse } from "@/interface/response";
import { NextResponse } from "next/server";

export const sendResponse = <T>(data: IApiResponse<T>) => {
  return NextResponse.json(
    {
      statusCode: data.statusCode,
      success: data.success,
      message: data.message,
      meta: data.meta || undefined,
      data: data.data || undefined,
    },
    { status: data.statusCode },
  );
};

export const sendErrorResponse = <T>(data: IErrorResponse<T>) => {
  return NextResponse.json(
    {
      statusCode: data.statusCode,
      success: data.success,
      message: data.message,
      error: data.error || undefined,
    },
    { status: data.statusCode },
  );
};

export default sendResponse;
