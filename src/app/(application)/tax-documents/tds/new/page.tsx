import { redirect } from "next/navigation";

// Preserve bookmarked filters; generation now uses the same Reports action as Mushak 6.6.
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const key of [
    "supplierId",
    "vatCodeId",
    "supplyType",
    "status",
    "searchTerm",
    "startFrom",
    "endTo",
  ]) {
    const value = params[key];
    if (typeof value === "string" && value) query.set(key, value);
  }
  redirect(`/vds-tds${query.size ? `?${query}` : ""}`);
}
