import z from "zod";

export const createUserZodSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  username: z.string().trim().optional(),
  email: z.string().trim().email("Invalid email address").toLowerCase(),
  phone: z
    .string()
    .min(10, "Phone number is required")
    .max(15, "Phone number is too long"),
  role: z.string().min(1, "Role is required"),
  type: z.enum(["admin", "staff"]),
  password: z
    .string()
    .trim()
    .min(6, "Password must be at least 6 characters")
    .optional(),
  confirmPassword: z
    .string()
    .trim()
    .min(6, "Confirm password must be at least 6 characters")
    .optional(),
  gender: z.enum(["male", "female", "other"]),
  address: z.string().optional(),
  profileImage: z.string().optional(),
  joinDate: z.string().optional(),
  designation: z.string().optional(),
  createdBy: z.string().optional(),
});

export const updateUserZodSchema = z.object({
  name: z.string().trim().optional(),
  username: z.string().trim().optional(),
  email: z.string().trim().toLowerCase().optional(),
  phone: z.string().optional(),
  role: z.string().optional(),
  type: z.enum(["admin", "staff"]).optional(),
  gender: z.enum(["male", "female", "other"]).optional(),
  address: z.string().optional(),
  profileImage: z.string().optional(),
  joinDate: z.string().optional(),
  designation: z.string().optional(),
  status: z
    .enum([
      "active",
      "inactive",
      "suspended",
      "retained",
      "terminated",
      "resigned",
      "onLeave",
      "retired",
    ])
    .optional(),
});

const UserValidation = {
  createUserZodSchema,
  updateUserZodSchema,
};

export default UserValidation;
