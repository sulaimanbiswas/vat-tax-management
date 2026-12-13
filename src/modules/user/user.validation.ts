import z from "zod";
import { newPasswordSchema } from "../auth/auth.validation";
import { localDocumentAssetPath } from "../upload/upload.constants";

const userAsset = z
  .string()
  .trim()
  .max(5000)
  .refine(
    (value) => !value || localDocumentAssetPath.test(value),
    "Upload an image or enter the path to a local PNG, JPEG, WebP or ICO image",
  );

export const createUserZodSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    username: z.string().trim().optional(),
    email: z.string().trim().email("Invalid email address").toLowerCase(),
    phone: z
      .string()
      .min(10, "Phone number is required")
      .max(15, "Phone number is too long"),
    role: z.string().min(1, "Role is required"),
    type: z.enum(["admin", "staff"]),
    password: newPasswordSchema,
    confirmPassword: z.string().optional(),
    gender: z.enum(["male", "female", "other"]),
    address: z.string().optional(),
    profileImage: z.string().optional(),
    joinDate: z.string().optional(),
    designation: z.string().optional(),
    withholdingId: z.string().trim().max(200).optional(),
    signatureUrl: userAsset.optional(),
    sealUrl: userAsset.optional(),
    createdBy: z.string().optional(),
  })
  .refine(
    ({ password, confirmPassword }) =>
      confirmPassword === undefined || password === confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    },
  );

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
  withholdingId: z.string().trim().max(200).optional(),
  signatureUrl: userAsset.optional(),
  sealUrl: userAsset.optional(),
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
