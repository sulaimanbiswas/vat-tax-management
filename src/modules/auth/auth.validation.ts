import z from "zod";

const loginZodSchema = z.object({
  identifier: z.string({
    error: "Identifier is required",
  }),
  password: z
    .string({
      error: "Password is required",
    })
    .min(6, "Password must be at least 6 characters long"),
});

const forgotPasswordZodSchema = z.object({
  email: z.string().email("Please provide a valid email address"),
});

const resetPasswordZodSchema = z.object({
  email: z.string().email("Please provide a valid email address"),
  otp: z.string().length(6, "OTP must be exactly 6 characters"),
  newPassword: z.string().min(6, "Password must be at least 6 characters long"),
});

const authValidation = {
  loginZodSchema,
  forgotPasswordZodSchema,
  resetPasswordZodSchema,
};

export default authValidation;
