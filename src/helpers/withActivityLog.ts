import { NextRequest, NextResponse } from "next/server";
import { getTrackingInfo } from "./getTrackingInfo";
import activityLogServices from "@/modules/activity-log/activity-log.service";

type RouteHandler = (
  request: NextRequest,
  context: any,
) => Promise<NextResponse> | NextResponse;

export const withActivityLog = (actionName: string, handler: RouteHandler) => {
  return async (request: NextRequest, context: any): Promise<NextResponse> => {
    const response = await handler(request, context);

    try {
      const trackingInfo = getTrackingInfo(request);
      const userId = request.headers.get("x-user-id") || "";
      const method = request.method;
      const endpoint = request.nextUrl.pathname;

      const statusCode = response.status;

      const status =
        statusCode >= 200 && statusCode < 300 ? "success" : "failure";

      if (userId) {
        activityLogServices
          .createActivityLog({
            userId,
            action: actionName,
            method,
            endpoint,
            status,
            statusCode,
            ...trackingInfo,
          })
          .catch((error) => {
            console.error("Error creating activity log:", error);
          });
      }
    } catch (error) {
      console.error("Activity Log Extraction Error:", error);
    }

    return response;
  };
};
