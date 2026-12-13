import { z } from "zod";
import { newPasswordSchema, verificationCodeSchema } from "./auth.validation";

export const profileSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your full name").max(100),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Enter a valid email address")
      .max(254),
    phone: z
      .string()
      .trim()
      .min(6, "Enter a valid phone number")
      .max(30)
      .regex(/^[+\d\s().-]+$/, "Enter a valid phone number"),
    address: z.string().trim().max(500),
    currentPassword: z.string().min(1).max(128).optional(),
    verificationCode: verificationCodeSchema.optional(),
    currentEmailCode: verificationCodeSchema.optional(),
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(128),
    newPassword: newPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .strict()
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((value) => value.currentPassword !== value.newPassword, {
    message: "Choose a password different from your current password",
    path: ["newPassword"],
  });
