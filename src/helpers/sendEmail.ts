import ENV from "@/config/env";
import nodemailer from "nodemailer";
import type SMTPTransport from "nodemailer/lib/smtp-transport";

export class MailDeliveryError extends Error {
  constructor() {
    super("Email delivery is unavailable.");
    this.name = "MailDeliveryError";
  }
}

export const sendEmail = async (
  to: string,
  subject: string,
  html: string,
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }>,
) => {
  const host = ENV.SMTP_HOST?.trim();
  const port = Number(ENV.SMTP_PORT);
  if (
    !host ||
    /(^|\.)example\.(com|org|net)$/i.test(host) ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  ) {
    console.error("Mail delivery failed: SMTP host or port is not configured");
    throw new MailDeliveryError();
  }

  try {
    const transportOptions: SMTPTransport.Options = {
      host,
      port,
      secure: ENV.SMTP_SECURE === "true",
      requireTLS: ENV.NODE_ENV === "production" && ENV.SMTP_SECURE !== "true",
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      tls: {
        rejectUnauthorized: ENV.NODE_ENV === "production",
      },
    };

    if (ENV.SMTP_USER && ENV.SMTP_PASS) {
      transportOptions.auth = {
        user: ENV.SMTP_USER,
        pass: ENV.SMTP_PASS,
      };
    }

    const transporter = nodemailer.createTransport(transportOptions);

    const fromName = ENV.EMAIL_FROM_NAME || "No Reply";
    const fromAddress = ENV.EMAIL_FROM_ADDRESS || ENV.SMTP_USER;

    await transporter.sendMail({
      from: `${fromName} <${fromAddress}>`,
      to,
      subject,
      html,
      attachments,
    });
  } catch {
    console.error("Mail delivery failed");
    throw new MailDeliveryError();
  }
};
