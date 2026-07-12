import ENV from "@/config/env";
import nodemailer from "nodemailer";
import SMTPTransport from "nodemailer/lib/smtp-transport";

export const sendEmail = async (to: string, subject: string, html: string) => {
  try {
    const transportOptions: SMTPTransport.Options = {
      host: ENV.SMTP_HOST,
      port: Number(ENV.SMTP_PORT),
      secure: ENV.SMTP_SECURE === "true",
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
    });
  } catch (error) {
    console.error("❌ Email Sending Error:", error);

    throw new Error("Failed to send email. Please try again later.");
  }
};
