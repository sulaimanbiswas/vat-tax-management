import z from "zod";

const createLoginHistoryZodSchema = z.object({
  userId: z.string().optional(),
  email: z.string().optional(),
  action: z.enum(["login", "logout", "failed_login"]),
  ipAddress: z.string().min(1, "IP Address is required"),
  browser: z.string().min(1, "Browser is required"),
  userAgent: z.string().min(1, "User Agent is required"),
  os: z.string().min(1, "Operating System is required"),
  status: z.enum(["success", "failure"]),
});

const updateLoginHistoryZodSchema = createLoginHistoryZodSchema
  .partial()
  .refine((data) => !("userId" in data) && !("email" in data), {
    message: "userId and email cannot be updated",
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });

const LoginHistoryValidation = {
  createLoginHistoryZodSchema,
  updateLoginHistoryZodSchema,
};

export default LoginHistoryValidation;
