import z from "zod";

const createActivityLogZodSchema = z.object({
  userId: z.string().optional(),
  action: z.string().min(1, "Action is required"),
  method: z.string().min(1, "Method is required"),
  endpoint: z.string().min(1, "Endpoint is required"),
  ipAddress: z.string().min(1, "IP Address is required"),
  browser: z.string().min(1, "Browser is required"),
  userAgent: z.string().min(1, "User Agent is required"),
  os: z.string().min(1, "Operating System is required"),
  statusCode: z
    .number()
    .int()
    .min(100)
    .max(599, "Status code must be a valid HTTP status code"),
  status: z.enum(["success", "failure"]),
});

const ActivityLogValidation = {
  createActivityLogZodSchema,
};

export default ActivityLogValidation;
