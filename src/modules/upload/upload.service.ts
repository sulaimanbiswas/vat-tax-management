import "server-only";

import { randomUUID } from "crypto";
import { mkdir, readFile, stat, statfs, writeFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";
import { ApiError } from "@/errors/api-error";
import {
  isAllowedUploadKind,
  isUploadScope,
  localDocumentAssetPath,
  UploadKind,
  UploadScope,
} from "./upload.constants";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const isReadOnlyServerlessRuntime =
  Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) ||
  process.cwd().startsWith(`${path.sep}var${path.sep}task`);

const uploadsRoot = process.env.UPLOADS_DIR?.trim()
  ? path.resolve(process.env.UPLOADS_DIR.trim())
  : isReadOnlyServerlessRuntime
    ? path.join(tmpdir(), "vat-tax-management", "uploads")
    : path.resolve(process.cwd(), "uploads");

const identifyImage = (buffer: Buffer) => {
  if (
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { extension: "png", contentType: "image/png" };
  }
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { extension: "jpg", contentType: "image/jpeg" };
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { extension: "webp", contentType: "image/webp" };
  }
  if (
    buffer.length >= 4 &&
    buffer[0] === 0x00 &&
    buffer[1] === 0x00 &&
    buffer[2] === 0x01 &&
    buffer[3] === 0x00
  ) {
    return { extension: "ico", contentType: "image/x-icon" };
  }
  throw new ApiError(400, "Only PNG, JPEG, WebP and ICO images are allowed");
};

const getScopeDirectory = (scope: UploadScope) => {
  const directory = path.resolve(uploadsRoot, scope);
  if (!directory.startsWith(`${uploadsRoot}${path.sep}`)) {
    throw new ApiError(400, "Invalid upload location");
  }
  return directory;
};

export const storeAssetBuffer = async (
  buffer: Buffer,
  scope: UploadScope,
  kind: UploadKind,
) => {
  if (buffer.length === 0) throw new ApiError(400, "The image file is empty");
  if (buffer.length > MAX_IMAGE_BYTES) {
    throw new ApiError(400, "Image must be 2 MB or smaller");
  }
  if (!isAllowedUploadKind(scope, kind)) {
    throw new ApiError(400, "This asset type is not valid for the upload area");
  }

  const detected = identifyImage(buffer);
  const directory = getScopeDirectory(scope);
  await mkdir(uploadsRoot, { recursive: true });
  await mkdir(directory, { recursive: true });
  const disk = await statfs(directory);
  if (disk.bavail * disk.bsize < 64 * 1024 * 1024 + buffer.length) {
    throw new ApiError(503, "Image storage is temporarily full");
  }
  const filename = `${kind}-${randomUUID()}.${detected.extension}`;
  await writeFile(path.join(directory, filename), buffer, { flag: "wx" });

  return {
    url: `/api/uploads/${scope}/${filename}`,
    filename,
    contentType: detected.contentType,
    size: buffer.length,
  };
};

export const storeUploadedAsset = async (
  file: File,
  scope: UploadScope,
  kind: UploadKind,
) => {
  if (file.size > MAX_IMAGE_BYTES)
    throw new ApiError(400, "Image must be 2 MB or smaller");
  return storeAssetBuffer(Buffer.from(await file.arrayBuffer()), scope, kind);
};

export const migrateDataUrlAsset = async (
  value: string | undefined,
  scope: UploadScope,
  kind: UploadKind,
) => {
  if (!value?.startsWith("data:image/")) return value || "";
  const match = value.match(
    /^data:image\/[a-zA-Z0-9.+-]+;base64,([a-zA-Z0-9+/=\s]+)$/,
  );
  if (!match) throw new ApiError(400, "The saved image data is invalid");
  const saved = await storeAssetBuffer(
    Buffer.from(match[1].replace(/\s/g, ""), "base64"),
    scope,
    kind,
  );
  return saved.url;
};

export const readStoredAsset = async (scopeValue: string, filename: string) => {
  if (!isUploadScope(scopeValue)) throw new ApiError(404, "Asset not found");
  if (!/^[a-z0-9-]+\.(png|jpg|webp|ico)$/i.test(filename)) {
    throw new ApiError(404, "Asset not found");
  }
  const directory = getScopeDirectory(scopeValue);
  const filePath = path.resolve(directory, filename);
  if (!filePath.startsWith(`${directory}${path.sep}`)) {
    throw new ApiError(404, "Asset not found");
  }

  try {
    if ((await stat(filePath)).size > MAX_IMAGE_BYTES)
      throw new ApiError(404, "Asset not found");
    const buffer = await readFile(filePath);
    return { buffer, ...identifyImage(buffer) };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(404, "Asset not found");
  }
};

export const embedDocumentAsset = async (value: unknown) => {
  if (typeof value !== "string") return undefined;
  const uploaded = value.match(
    /^\/api\/uploads\/(document-assets|user-assets|site-assets)\/([a-z0-9.-]+)$/i,
  );
  try {
    if (uploaded) {
      const asset = await readStoredAsset(uploaded[1], uploaded[2]);
      return `data:${asset.contentType};base64,${asset.buffer.toString("base64")}`;
    }
    const embedded =
      value.length <= 2_800_000 &&
      value.match(/^data:image\/[a-z0-9.+-]+;base64,([a-z0-9+/=\s]+)$/i);
    if (embedded) {
      const buffer = Buffer.from(embedded[1], "base64");
      if (buffer.length > MAX_IMAGE_BYTES) return undefined;
      return `data:${identifyImage(buffer).contentType};base64,${buffer.toString("base64")}`;
    }
    if (!localDocumentAssetPath.test(value)) return undefined;
    const file = path.join(process.cwd(), "public", value);
    if ((await stat(file)).size > MAX_IMAGE_BYTES) return undefined;
    const buffer = await readFile(file);
    return `data:${identifyImage(buffer).contentType};base64,${buffer.toString("base64")}`;
  } catch (error) {
    if (
      error instanceof ApiError ||
      ["ENOENT", "ENOTDIR"].includes(
        (error as NodeJS.ErrnoException).code ?? "",
      )
    )
      return undefined;
    throw error;
  }
};
