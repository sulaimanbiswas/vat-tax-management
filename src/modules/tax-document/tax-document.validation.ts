import z from "zod";

export const generateTaxDocumentSchema = z
  .object({
    documentType: z.enum(["mushak-6.6", "tds-certificate"]),
    filters: z
      .object({
        supplierId: z.string().optional(),
        vatCodeId: z.string().optional(),
        supplyType: z.enum(["goods", "services"]).optional(),
        status: z.enum(["draft", "finalized", "cancelled"]).optional(),
        searchTerm: z.string().trim().optional(),
        startFrom: z.iso.date().optional(),
        endTo: z.iso.date().optional(),
      })
      .optional()
      .default({}),
  })
  .superRefine((payload, ctx) => {
    if (
      payload.filters.startFrom &&
      payload.filters.endTo &&
      payload.filters.startFrom > payload.filters.endTo
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["filters"],
        message: "Start date cannot be after end date",
      });
    }
  });

export const generateMushakBatchSchema = z.object({
  batchId: z.uuid(),
  filters: generateTaxDocumentSchema.shape.filters,
}).strict();
