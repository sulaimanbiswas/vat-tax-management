import { literalSearch } from "@/helpers/paginationHelper";
import { vdsTdsSearchableFields } from "./vds-tds.constants";

export function buildVdsTdsSearch(searchTerm?: string) {
  const term = searchTerm?.trim();
  if (!term) return undefined;

  const condition = { $regex: literalSearch(term), $options: "i" };
  return {
    $or: vdsTdsSearchableFields.map((field) => ({ [field]: condition })),
  };
}
