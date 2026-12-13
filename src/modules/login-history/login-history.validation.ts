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

const LoginHistoryValidation = {
  createLoginHistoryZodSchema,
};

export default LoginHistoryValidation;
