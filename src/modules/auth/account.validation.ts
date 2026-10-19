import { z } from "zod";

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
  })
  .strict();

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(128),
    newPassword: z
      .string()
      .min(8, "Use at least 8 characters")
      .max(72, "Use at most 72 characters")
      .refine(
        (value) => new TextEncoder().encode(value).length <= 72,
        "Password must be at most 72 bytes",
      ),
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
