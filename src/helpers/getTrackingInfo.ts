import { isIP } from "node:net";
import type { NextRequest } from "next/server";
import { UAParser } from "ua-parser-js";
import ENV from "@/config/env";

const joinDetails = (...values: Array<string | undefined>) =>
  values.filter(Boolean).join(" ");

export const getTrackingInfo = (request: NextRequest) => {
  const header = ENV.TRUSTED_CLIENT_IP_HEADER?.trim();
  const ip = header ? request.headers.get(header)?.trim() : undefined;
  const userAgent =
    request.headers.get("user-agent")?.slice(0, 512) || "Unavailable";
  const parser = new UAParser(userAgent);
  const browser = parser.getBrowser();
  const os = parser.getOS();
  const device = parser.getDevice();

  return {
    ipAddress: ip && isIP(ip) ? ip : "Unavailable",
    browser: joinDetails(browser.name, browser.version) || "Unknown browser",
    os: joinDetails(os.name, os.version) || "Unknown OS",
    device:
      joinDetails(device.vendor, device.model, device.type) || "Unknown device",
    userAgent,
  };
};
