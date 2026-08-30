import z from "zod";

export const generateTaxDocumentSchema = z.object({
  documentType: z.literal("mushak-6.6"),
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
});
