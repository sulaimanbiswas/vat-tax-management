import { getSmtpDeliverySettings } from "@/modules/smtp-settings/smtp-settings.service";
import { createSmtpTransport } from "@/modules/smtp-settings/smtp-transport";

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
  try {
    const { config, legacyDevelopment } = await getSmtpDeliverySettings();
    if (!config.enabled || !config.fromAddress) throw new MailDeliveryError();

    const transporter = createSmtpTransport(config, legacyDevelopment);
    try {
      await transporter.sendMail({
        from: { name: config.fromName, address: config.fromAddress },
        to,
        subject,
        html,
        attachments,
      });
    } finally {
      transporter.close();
    }
  } catch {
    console.error("Mail delivery unavailable or disabled");
    throw new MailDeliveryError();
  }
};
