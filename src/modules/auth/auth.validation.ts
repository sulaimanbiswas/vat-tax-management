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

export const AuthValidation = {
  loginZodSchema,
};
