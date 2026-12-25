import { z } from "zod";

export const smtpSettingsSchema = z
  .object({
    enabled: z.boolean(),
    host: z
      .string()
      .trim()
      .toLowerCase()
      .max(253)
      .refine(
        (value) => !value || /^[a-z0-9]+(?:[.-][a-z0-9]+)*$/.test(value),
        "Enter a mail server hostname without a protocol or port.",
      ),
    port: z.number().int().min(1).max(65535),
    secure: z.boolean(),
    username: z.string().trim().max(320),
    password: z.string().max(2048).optional(),
    fromName: z.string().trim().max(100),
    fromAddress: z.email().or(z.literal("")),
  })
  .strict()
  .superRefine((settings, context) => {
    if (settings.password && !settings.username) {
      context.addIssue({
        code: "custom",
        path: ["username"],
        message: "Enter the SMTP username for this password.",
      });
    }
    if (!settings.enabled) return;
    if (
      !settings.host ||
      /(^|\.)example\.(com|org|net)$/i.test(settings.host)
    ) {
      context.addIssue({
        code: "custom",
        path: ["host"],
        message: "Enter your SMTP server host to enable email.",
      });
    }
    if (!settings.fromAddress) {
      context.addIssue({
        code: "custom",
        path: ["fromAddress"],
        message: "Enter a sender email to enable email.",
      });
    }
  });

export type SmtpSettingsPayload = z.infer<typeof smtpSettingsSchema>;
export type SmtpSettingsConfig = Omit<SmtpSettingsPayload, "password">;
export type SmtpSettingsView = SmtpSettingsConfig & {
  hasPassword: boolean;
  source: "environment" | "settings";
  adminLoginOtpEnabled: boolean;
};
