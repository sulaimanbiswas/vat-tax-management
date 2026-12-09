import "server-only";

import { access } from "fs/promises";
import puppeteer from "puppeteer-core";
import ENV from "@/config/env";
import { ApiError } from "@/errors/api-error";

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

export const generateSelectablePdf = async (
  source: string | { html: string },
) => {
  const executablePath = await findChromeExecutable();
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args:
      process.platform === "linux"
        ? [
            "--no-sandbox",
            "--disable-setuid-sandbox",
            "--disable-dev-shm-usage",
          ]
        : ["--disable-gpu"],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 794, height: 1123, deviceScaleFactor: 1 });
    if (typeof source === "string") {
      await page.goto(source, { waitUntil: "networkidle0", timeout: 45_000 });
    } else {
      await page.setContent(source.html, { waitUntil: "load" });
    }
    await page.waitForSelector("#mushak-document", {
      visible: true,
      timeout: 15_000,
    });
    await page.evaluate(async () => {
      if (document.fonts?.ready) await document.fonts.ready;
      const images = Array.from(document.images);
      await Promise.all(
        images.map(
          (image) =>
            new Promise<void>((resolve) => {
              if (image.complete) {
                resolve();
                return;
              }
              image.addEventListener("load", () => resolve(), { once: true });
              image.addEventListener("error", () => resolve(), { once: true });
            }),
        ),
      );
    });
    await page.emulateMediaType("print");
    const pdf = await page.pdf({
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
