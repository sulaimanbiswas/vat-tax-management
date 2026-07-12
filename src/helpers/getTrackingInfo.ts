import { NextRequest } from "next/server";

export const getTrackingInfo = (request: NextRequest) => {
  return {
    ipAddress: request.headers.get("x-device-ip") || "Unknown IP",
    browser: request.headers.get("x-device-browser") || "Unknown Browser",
    os: request.headers.get("x-device-os") || "Unknown OS",
    userAgent: request.headers.get("x-device-ua") || "Unknown Device",
  };
};
