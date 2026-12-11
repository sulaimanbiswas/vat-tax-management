import z from "zod";
import { PERMISSIONS } from "@/constants/permission";

const knownPermissions = new Set<string>(Object.values(PERMISSIONS));

export const createRoleZodSchema = z.object({
  name: z
    .string()
    .min(1, "Role name is required")
    .trim()
    .nonempty("Role name cannot be empty"),
  description: z.string().trim().optional(),
  permissions: z.array(
    z
      .string()
      .refine(
        (permission) => knownPermissions.has(permission),
        "Unknown permission",
      ),
  ),
  level: z
    .number()
    .nonnegative("Level must be a non-negative number")
    .optional(),
  status: z.enum(["active", "inactive"]).optional(),
});

export const updateRoleZodSchema = createRoleZodSchema
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided for update",
  );

const RoleValidation = {
  createRoleZodSchema,
  updateRoleZodSchema,
};

export default RoleValidation;
