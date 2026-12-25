import "server-only";

import nodemailer from "nodemailer";
import type { SmtpSettingsPayload } from "./smtp-settings.validation";

export const createSmtpTransport = (
  settings: SmtpSettingsPayload,
  legacyDevelopment = false,
) =>
  nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    requireTLS: !settings.secure && !legacyDevelopment,
    auth:
      settings.username && settings.password
        ? { user: settings.username, pass: settings.password }
        : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    tls: { rejectUnauthorized: !legacyDevelopment },
    disableFileAccess: true,
    disableUrlAccess: true,
  });
