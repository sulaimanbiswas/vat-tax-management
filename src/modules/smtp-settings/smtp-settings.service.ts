import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  hkdfSync,
  randomBytes,
} from "node:crypto";
import dbConnect from "@/config/dbConnect";
import ENV, { getAccessTokenSecret } from "@/config/env";
import { ApiError } from "@/errors/api-error";
import SmtpSettings from "./smtp-settings.model";
import { createSmtpTransport } from "./smtp-transport";
import type {
  SmtpSettingsConfig,
  SmtpSettingsPayload,
  SmtpSettingsView,
} from "./smtp-settings.validation";

const singletonId = "primary";
const key = () =>
  Buffer.from(
    hkdfSync(
      "sha256",
      getAccessTokenSecret(),
      "",
      "vds-tds:smtp-password:v1",
      32,
    ),
  );

function encryptPassword(password: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([
    cipher.update(password, "utf8"),
    cipher.final(),
  ]);
  return [iv, cipher.getAuthTag(), encrypted]
    .map((part) => part.toString("base64"))
    .join(".");
}

function decryptPassword(value: string) {
  const [iv, tag, encrypted] = value
    .split(".")
    .map((part) => Buffer.from(part, "base64"));
  const cipher = createDecipheriv("aes-256-gcm", key(), iv);
  cipher.setAuthTag(tag);
  return Buffer.concat([cipher.update(encrypted), cipher.final()]).toString(
    "utf8",
  );
}

function environmentSettings(): SmtpSettingsPayload {
  const host = ENV.SMTP_HOST?.trim() || "";
  const port = Number(ENV.SMTP_PORT);
  const validPort = Number.isInteger(port) && port >= 1 && port <= 65535;
  return {
    enabled: Boolean(
      host && !/(^|\.)example\.(com|org|net)$/i.test(host) && validPort,
    ),
    host,
    port: validPort ? port : 587,
    secure: ENV.SMTP_SECURE === "true",
    username: ENV.SMTP_USER || "",
    password: ENV.SMTP_PASS || undefined,
    fromName: ENV.EMAIL_FROM_NAME || "No Reply",
    fromAddress: ENV.EMAIL_FROM_ADDRESS || ENV.SMTP_USER || "",
  };
}

function toView(
  config: SmtpSettingsConfig,
  hasPassword: boolean,
  source: SmtpSettingsView["source"],
): SmtpSettingsView {
  const { enabled, host, port, secure, username, fromName, fromAddress } =
    config;
  return {
    enabled,
    host,
    port,
    secure,
    username,
    fromName,
    fromAddress,
    hasPassword,
    source,
    adminLoginOtpEnabled: ENV.ADMIN_LOGIN_OTP_ENABLED,
  };
}

const readStored = async () => {
  await dbConnect();
  return SmtpSettings.findById(singletonId).select("+encryptedPassword").lean();
};

export async function getSmtpSettings() {
  const stored = await readStored();
  if (stored)
    return toView(stored, Boolean(stored.encryptedPassword), "settings");
  const environment = environmentSettings();
  return toView(environment, Boolean(environment.password), "environment");
}

export async function getSmtpDeliverySettings() {
  const stored = await readStored();
  if (!stored)
    return {
      config: environmentSettings(),
      legacyDevelopment: ENV.NODE_ENV !== "production",
    };
  const password =
    stored.enabled && stored.encryptedPassword
      ? decryptPassword(stored.encryptedPassword)
      : undefined;
  return { config: { ...stored, password }, legacyDevelopment: false };
}

export async function saveSmtpSettings(
  payload: SmtpSettingsPayload,
  userId: string,
) {
  const { password, ...config } = payload;
  const stored = await readStored();
  const environment = stored ? undefined : environmentSettings();
  const previous = stored ?? environment;
  const sameServer =
    previous?.host.toLowerCase() === config.host &&
    previous?.port === config.port &&
    previous?.secure === config.secure &&
    previous?.username === config.username;
  const newPassword = config.username
    ? password || (sameServer ? environment?.password : undefined)
    : undefined;
  const encryptedPassword = newPassword
    ? encryptPassword(newPassword)
    : config.username && sameServer
      ? stored?.encryptedPassword
      : undefined;

  if (config.enabled && config.username && !encryptedPassword) {
    throw new ApiError(
      400,
      "Enter the SMTP password for this server and username.",
    );
  }
  if (ENV.ADMIN_LOGIN_OTP_ENABLED) {
    if (!config.enabled)
      throw new ApiError(
        409,
        "SMTP must stay enabled while administrator login codes are required.",
      );
    const transporter = createSmtpTransport({
      ...config,
      password:
        newPassword ||
        (encryptedPassword ? decryptPassword(encryptedPassword) : undefined),
    });
    try {
      await transporter.verify();
    } catch {
      throw new ApiError(
        422,
        "SMTP verification failed. Check the server, encryption and credentials.",
      );
    } finally {
      transporter.close();
    }
  }

  const update = {
    $set: {
      ...config,
      updatedBy: userId,
      ...(encryptedPassword ? { encryptedPassword } : {}),
    },
    ...(!encryptedPassword ? { $unset: { encryptedPassword: 1 } } : {}),
  };
  const result = await SmtpSettings.findOneAndUpdate(
    {
      _id: singletonId,
      ...(stored
        ? { updatedAt: stored.updatedAt }
        : { updatedAt: { $exists: false } }),
    },
    update,
    { upsert: !stored, returnDocument: "after", runValidators: true },
  ).lean();
  if (!result)
    throw new ApiError(409, "SMTP settings changed. Refresh and try again.");
  return toView(result, Boolean(encryptedPassword), "settings");
}
