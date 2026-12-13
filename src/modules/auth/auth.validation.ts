import z from "zod";

const bcryptPasswordSchema = z
  .string()
  .max(72)
  .refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    "Use at most 72 bytes",
  );

export const newPasswordSchema = bcryptPasswordSchema.min(
  15,
  "Use at least 15 characters",
);

export const seedPasswordSchema = bcryptPasswordSchema
  .min(8, "Use at least 8 characters")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[a-z]/, "Include a lowercase letter")
  .regex(/[0-9]/, "Include a number")
  .regex(/[!-/:-@\[-`{-~]/, "Include a special character");

export const verificationCodeSchema = z
  .string()
  .regex(/^\d{6}$/, "Enter the six-digit code");

export const loginZodSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, "Email or Username is required")
    .max(254),
  password: z
    .string({
      error: "Password is required",
    })
    .min(1)
    .max(128),
  code: verificationCodeSchema.optional(),
});

const emailSchema = z.string().trim().toLowerCase().email().max(254);

export const forgotPasswordZodSchema = z.object({
  email: emailSchema,
});

export const resetPasswordZodSchema = z.object({
  email: emailSchema,
  otp: verificationCodeSchema,
  newPassword: newPasswordSchema,
});

const authValidation = {
  loginZodSchema,
  forgotPasswordZodSchema,
  resetPasswordZodSchema,
};

export default authValidation;
