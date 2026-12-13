import "server-only";

import { access } from "fs/promises";
import puppeteer from "puppeteer-core";
import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";
import type { HTTPRequest } from "puppeteer-core";

const getChromeCandidates = () => {
  const candidates = [ENV.CHROME_EXECUTABLE_PATH].filter(Boolean);

  if (process.platform === "win32") {
    const programFiles = process.env.PROGRAMFILES || "C:\\Program Files";
    const programFilesX86 =
      process.env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)";
    const localAppData = process.env.LOCALAPPDATA;
    candidates.push(
      `${programFiles}\\Google\\Chrome\\Application\\chrome.exe`,
      `${programFilesX86}\\Google\\Chrome\\Application\\chrome.exe`,
      `${programFiles}\\Microsoft\\Edge\\Application\\msedge.exe`,
    );
    if (localAppData) {
      candidates.push(
        `${localAppData}\\Google\\Chrome\\Application\\chrome.exe`,
      );
    }
  } else if (process.platform === "darwin") {
    candidates.push(
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
      "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    );
  } else {
    candidates.push(
      "/usr/bin/google-chrome",
      "/usr/bin/google-chrome-stable",
      "/usr/bin/chromium",
      "/usr/bin/chromium-browser",
    );
  }

  return [...new Set(candidates)];
};

const findChromeExecutable = async () => {
  for (const candidate of getChromeCandidates()) {
    try {
      await access(candidate);
      return candidate;
    } catch {
      // Continue through the supported Chrome/Edge installation locations.
    }
  }
  throw new ApiError(
    500,
    "PDF generation requires Chrome/Chromium. Configure CHROME_EXECUTABLE_PATH.",
  );
};

type PdfSource =
  | { html: string }
  | { url: URL; dataPath: string; data: unknown; externalShare: boolean };
const pdfJobs = new Map<string, Promise<Buffer>>();

const renderPdf = async (source: PdfSource) => {
  const executablePath = await findChromeExecutable();
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    timeout: 15_000,
    protocolTimeout: 20_000,
    args: process.platform === "linux" ? ["--disable-dev-shm-usage"] : [],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
    await page.setRequestInterception(true);
    const handleRequest = async (request: HTTPRequest) => {
      const url = new URL(request.url());
      if (
        "url" in source &&
        request.method() === "GET" &&
        !request.redirectChain().length &&
        url.origin === source.url.origin
      ) {
        if (url.pathname === source.dataPath && !url.search) {
          await request.respond({
            status: 200,
            contentType: "application/json",
            body: JSON.stringify({ data: source.data }),
          });
          return;
        }
        if (
          url.href === source.url.href ||
          url.pathname.startsWith("/_next/static/") ||
          url.pathname === "/fonts/Kalpurush.ttf"
        ) {
          await request.continue();
          return;
        }
      }
      if (url.protocol === "data:") await request.continue();
      else await request.abort();
    };
    page.on("request", (request) => {
      void handleRequest(request).catch(() => {
        if (!request.isInterceptResolutionHandled())
          void request.abort().catch(() => {});
      });
    });
    if ("url" in source) {
      await page.goto(source.url.toString(), {
        waitUntil: "domcontentloaded",
        timeout: 20_000,
      });
    } else {
      await page.setContent(source.html, {
        waitUntil: "load",
        timeout: 15_000,
      });
    }
    await page.waitForSelector("#mushak-document", {
      visible: true,
      timeout: 15_000,
    });
    await page.waitForFunction(
      () =>
        document.fonts.status === "loaded" &&
        Array.from(document.images).every((image) => image.complete),
      { timeout: 8_000 },
    );
    await page.emulateMediaType("print");
    const pdf = await page.pdf({
      timeout: 10_000,
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });
    return Buffer.from(pdf);
  } finally {
    await browser.close();
  }
};

export const generateSelectablePdf = async (source: PdfSource) => {
  const key =
    "url" in source
      ? `${source.url.href}:${source.externalShare}`
      : "tds-return";
  const activeJob = pdfJobs.get(key);
  if (activeJob) return activeJob;
  if (pdfJobs.size >= 2)
    throw new ApiError(503, "PDF rendering is busy. Try again shortly.");
  const job = renderPdf(source);
  pdfJobs.set(key, job);
  try {
    return await job;
  } finally {
    pdfJobs.delete(key);
  }
};
