import { NextRequest } from "next/server";
import { UAParser } from "ua-parser-js";

const firstHeaderValue = (value: string | null) =>
  value?.split(",")[0]?.trim() || "";

const normalizeIpAddress = (value: string) => {
  let ipAddress = value.trim().replace(/^for=/i, "").replace(/^"|"$/g, "");

  if (ipAddress.startsWith("[")) {
    ipAddress = ipAddress.slice(1, ipAddress.indexOf("]"));
  } else if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(ipAddress)) {
    ipAddress = ipAddress.replace(/:\d+$/, "");
  }

  return ipAddress.replace(/^::ffff:/i, "") || "Unavailable";
};

const getClientIp = (request: NextRequest) => {
  const forwarded = request.headers.get("forwarded");
  const forwardedIp = forwarded?.match(/(?:^|[;,]\s*)for=("?[^;,]+"?)/i)?.[1];
  const rawIp =
    firstHeaderValue(request.headers.get("cf-connecting-ip")) ||
    firstHeaderValue(request.headers.get("true-client-ip")) ||
    firstHeaderValue(request.headers.get("x-real-ip")) ||
    firstHeaderValue(request.headers.get("x-vercel-forwarded-for")) ||
    firstHeaderValue(request.headers.get("x-forwarded-for")) ||
    forwardedIp ||
    firstHeaderValue(request.headers.get("x-device-ip"));

  return rawIp ? normalizeIpAddress(rawIp) : "Unavailable";
};

const joinDetails = (...values: Array<string | undefined>) =>
  values.filter(Boolean).join(" ");

export const getTrackingInfo = (request: NextRequest) => {
  const userAgent =
    request.headers.get("user-agent") ||
    request.headers.get("x-device-ua") ||
    "Unavailable";
  const parser = new UAParser(userAgent);
  const browserInfo = parser.getBrowser();
  const osInfo = parser.getOS();
  const deviceInfo = parser.getDevice();

  const browser =
    joinDetails(browserInfo.name, browserInfo.version) ||
    request.headers.get("x-device-browser") ||
    "Unknown browser";
  const os =
    joinDetails(osInfo.name, osInfo.version) ||
    request.headers.get("x-device-os") ||
    "Unknown OS";
  const device =
    joinDetails(deviceInfo.vendor, deviceInfo.model, deviceInfo.type) ||
    request.headers.get("x-device-device") ||
    "Desktop or laptop";

  return {
    ipAddress: getClientIp(request),
    browser,
    os,
    device,
    userAgent,
  };
};
