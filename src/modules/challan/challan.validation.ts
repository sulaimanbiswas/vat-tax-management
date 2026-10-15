import { z } from "zod";

const text = z.string().trim().min(1).max(200);
const date = z.iso.date();
export const createChallanSchema = z
  .object({
    taxType: z.enum(["tds", "vds"]),
    number: text,
    date,
    bank: text,
    branch: z.string().trim().max(200).default(""),
    paymentMethod: z.literal("a-challan").default("a-challan"),
    totalAmount: z
      .number()
      .finite()
      .positive()
      .max(999999999999.99)
      .refine(
        (value) => Math.abs(value * 100 - Math.round(value * 100)) < 0.01,
        "Use at most two decimal places",
      ),
    remarks: z.string().trim().max(1000).default(""),
    records: z
      .array(
        z.object({
          sourceRecordId: z
            .string()
            .regex(/^[a-f\d]{24}$/i, "Invalid assessment ID")
            .transform((value) => value.toLowerCase()),
          deductionDate: date,
        }),
      )
      .min(1)
      .max(500),
  })
  .superRefine((value, ctx) => {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Dhaka",
    }).format(new Date());
    if (value.date > today)
      ctx.addIssue({
        code: "custom",
        path: ["date"],
        message: "Deposit date cannot be in the future",
      });
    if (
      new Set(value.records.map((row) => row.sourceRecordId)).size !==
      value.records.length
    )
      ctx.addIssue({
        code: "custom",
        path: ["records"],
        message: "Select each assessment only once",
      });
    value.records.forEach((row, index) => {
      if (row.deductionDate > value.date)
        ctx.addIssue({
          code: "custom",
          path: ["records", index, "deductionDate"],
          message: "Deduction date cannot be after deposit date",
        });
    });
  });
export type CreateChallan = z.infer<typeof createChallanSchema>;
export const challanIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, "Invalid challan ID");
export const challanRevisionSchema = z.object({
  revision: z.number().int().nonnegative(),
});
export const updateChallanSchema = createChallanSchema.safeExtend({
  revision: z.number().int().nonnegative(),
});
