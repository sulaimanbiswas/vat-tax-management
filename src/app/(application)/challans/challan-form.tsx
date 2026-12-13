"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "nextjs-toploader/app";
import { toast } from "sonner";
import api from "@/config/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  errorMessage,
  money,
  refreshChallans,
  type Result,
  type SavedChallan,
} from "./challan-client";

type Assessment = {
  _id: string;
  supplierName: string;
  invoiceNo?: string;
  invoiceDate?: string;
  tdsAmount: number;
  vdsAmount: number;
};

export function EditChallanForm({ id }: { id: string }) {
  const challan = useQuery({
    queryKey: ["challans", "detail", id],
    retry: false,
    queryFn: async ({ signal }) =>
      (
        await api.get<{ data: SavedChallan }>(
          `/challan/${encodeURIComponent(id)}`,
          { signal },
        )
      ).data.data,
  });
  if (challan.isPending) return <p role="status">Loading challan...</p>;
  if (!challan.data)
    return (
      <div className="space-y-3">
        <p role="alert">
          {errorMessage(challan.error, "Could not load challan")}
        </p>
        <Button asChild variant="outline">
          <Link href="/challans">Back to challans</Link>
        </Button>
      </div>
    );
  return <ChallanForm key={id} editing={challan.data} />;
}

export default function ChallanForm({ editing }: { editing?: SavedChallan }) {
  const router = useRouter();
  const client = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [taxType, setTaxType] = useState<SavedChallan["taxType"]>(
    editing?.taxType ?? "tds",
  );
  const [search, setSearch] = useState("");
  const [selectedSearch, setSelectedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<
    Record<string, { record: Assessment }>
  >(() =>
    Object.fromEntries(
      (editing?.records ?? []).map((row) => [
        row.sourceRecordId,
        {
          record: {
            _id: row.sourceRecordId,
            supplierName: row.supplierName,
            invoiceNo: row.invoiceNo,
            tdsAmount: editing?.taxType === "tds" ? row.amount : 0,
            vdsAmount: editing?.taxType === "vds" ? row.amount : 0,
          },
        },
      ]),
    ),
  );
  const [form, setForm] = useState({
    number: editing?.number ?? "",
    date: editing?.date ?? "",
    bank: editing?.bank ?? "",
    branch: editing?.branch ?? "",
    totalAmount: editing ? String(editing.totalAmount) : "",
    remarks: editing?.remarks ?? "",
  });
  const [initialRevision] = useState(editing?.revision ?? 0);
  const eligible = useQuery({
    queryKey: ["challan-eligible", taxType, search, page, editing?._id],
    queryFn: async () =>
      (
        await api.get<Result<Assessment>>("/challan", {
          params: {
            mode: "eligible",
            taxType,
            search,
            page,
            editingId: editing?._id,
          },
        })
      ).data,
  });
  const amount = (record: Assessment) =>
    taxType === "tds" ? record.tdsAmount : record.vdsAmount;
  const selectedRows = Object.values(selected);
  const availableRows = (eligible.data?.data ?? []).filter(
    (record) => !selected[record._id],
  );
  const filteredSelected = selectedRows.filter(({ record }) =>
    [record.supplierName, record.invoiceNo, record._id].some((value) =>
      value?.toLowerCase().includes(selectedSearch.trim().toLowerCase()),
    ),
  );
  const totalPages = Math.max(
    1,
    Math.ceil(
      (eligible.data?.meta.total ?? 0) / (eligible.data?.meta.limit ?? 25),
    ),
  );
  const allocated =
    selectedRows.reduce(
      (sum, row) => sum + Math.round(amount(row.record) * 100),
      0,
    ) / 100;
  const update = (key: keyof typeof form, value: string) =>
    setForm((current) => ({ ...current, [key]: value }));
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
  }).format(new Date());
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">
        {editing ? `Edit challan: ${editing.number}` : "Add challan"}
      </h1>
      <form
        className="bg-card space-y-5 rounded-lg border p-5"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!selectedRows.length) {
            toast.error("Select at least one assessment");
            return;
          }
          setSaving(true);
          try {
            const payload = {
              ...form,
              taxType,
              totalAmount: Number(form.totalAmount),
              records: selectedRows.map((row) => ({
                sourceRecordId: row.record._id,
              })),
            };
            if (editing)
              await api.patch(`/challan/${editing._id}`, {
                ...payload,
                revision: initialRevision,
              });
            else await api.post("/challan", payload);
            toast.success(
              "Challan saved. Linked certificates will use these deposit details.",
            );
            await refreshChallans(client);
            router.replace("/challans");
          } catch (error) {
            toast.error(errorMessage(error, "Unable to save challan"));
          } finally {
            setSaving(false);
          }
        }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-medium">Deposit details</h2>
          <Button
            type="button"
            variant="ghost"
            disabled={saving}
            onClick={() => router.push("/challans")}
          >
            Cancel
          </Button>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <label className="space-y-1 text-sm">
            Tax type
            <select
              className="bg-background h-9 w-full rounded-md border px-3"
              value={taxType}
              onChange={(event) => {
                setTaxType(event.target.value as "tds" | "vds");
                setSelected({});
                setSelectedSearch("");
                setPage(1);
              }}
            >
              <option value="tds">TDS — Income tax</option>
              <option value="vds">VDS — VAT</option>
            </select>
          </label>
          {(
            [
              ["number", "Challan number", "text", true],
              ["date", "Deposit date", "date", true],
              ["bank", "Bank name", "text", true],
              ["branch", "Branch", "text", false],
              ["totalAmount", "Total deposited amount (BDT)", "number", true],
            ] as const
          ).map(([key, label, type, required]) => (
            <label key={key} className="space-y-1 text-sm">
              {label}
              {required && " *"}
              <Input
                required={required}
                type={type}
                value={form[key]}
                max={
                  type === "date"
                    ? today
                    : type === "number"
                      ? 999999999999.99
                      : undefined
                }
                min={type === "number" ? "0.01" : undefined}
                step={type === "number" ? "0.01" : undefined}
                maxLength={type === "text" ? 200 : undefined}
                onChange={(event) => update(key, event.target.value)}
              />
            </label>
          ))}
        </div>
        <label className="block space-y-1 text-sm">
          Remarks
          <Input
            value={form.remarks}
            maxLength={1000}
            onChange={(event) => update("remarks", event.target.value)}
          />
        </label>
        <section className="space-y-4" aria-labelledby="link-assessments-title">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="link-assessments-title" className="text-lg font-medium">
              Link assessments
            </h2>
            <span
              className="bg-primary/10 rounded-md px-3 py-2 text-sm font-medium"
              aria-live="polite"
            >
              {selectedRows.length} selected / BDT {money(allocated)}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">
            Each selected assessment links its full {taxType.toUpperCase()}{" "}
            amount. The assessment creation date is used as the deduction date.
            TDS and VDS use separate challans.
          </p>
          <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <div className="min-w-0 overflow-hidden rounded-lg border">
              <div className="bg-muted/30 space-y-3 border-b p-4">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-medium">Available assessments</h3>
                  <span className="text-muted-foreground text-xs">
                    {availableRows.length} available on this page
                  </span>
                </div>
                <Input
                  aria-label="Search eligible assessments"
                  placeholder="Search supplier or invoice…"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted-foreground text-xs">
                    Select across pages / Maximum 500
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      saving ||
                      eligible.isFetching ||
                      !availableRows.length ||
                      selectedRows.length >= 500
                    }
                    onClick={() =>
                      setSelected((current) => {
                        const next = { ...current };
                        for (const record of availableRows) {
                          if (Object.keys(next).length >= 500) break;
                          next[record._id] = { record };
                        }
                        return next;
                      })
                    }
                  >
                    Select this page
                  </Button>
                </div>
              </div>
              <div
                className="h-80 overflow-auto"
                aria-busy={eligible.isFetching}
              >
                {eligible.isLoading ? (
                  <p className="text-muted-foreground p-6 text-sm">
                    Loading assessments…
                  </p>
                ) : eligible.isError ? (
                  <p role="alert" className="p-6 text-sm">
                    Could not load assessments.{" "}
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => eligible.refetch()}
                    >
                      Retry
                    </Button>
                  </p>
                ) : (
                  <div>
                    <table className="w-full text-sm">
                      <thead className="bg-muted text-muted-foreground sticky top-0 z-10 text-xs">
                        <tr>
                          <th className="w-12 p-3">
                            <span className="sr-only">Select</span>
                          </th>
                          <th className="text-left">Supplier / invoice</th>
                          <th className="p-3 text-right">
                            {taxType.toUpperCase()} (BDT)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {availableRows.map((record) => (
                          <tr
                            key={record._id}
                            className="hover:bg-muted/30 border-t"
                          >
                            <td className="p-3">
                              <input
                                type="checkbox"
                                className="accent-primary size-4"
                                disabled={
                                  saving ||
                                  (!selected[record._id] &&
                                    selectedRows.length >= 500)
                                }
                                aria-label={`Select ${record.supplierName} ${record.invoiceNo || record._id}`}
                                checked={!!selected[record._id]}
                                onChange={(event) =>
                                  setSelected((current) => {
                                    const next = { ...current };
                                    if (event.target.checked)
                                      next[record._id] = {
                                        record,
                                      };
                                    else delete next[record._id];
                                    return next;
                                  })
                                }
                              />
                            </td>
                            <td className="min-w-40 py-3 pr-3">
                              <span className="font-medium wrap-break-word">
                                {record.supplierName}
                              </span>
                              <div className="text-muted-foreground">
                                {record.invoiceNo || "No invoice number"} ·{" "}
                                {record.invoiceDate?.slice(0, 10) ||
                                  "No invoice date"}
                              </div>
                              <div className="text-muted-foreground mt-1 text-xs">
                                ID {record._id.slice(-6)}
                              </div>
                            </td>
                            <td className="p-3 text-right font-medium whitespace-nowrap tabular-nums">
                              {money(amount(record))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {availableRows.length === 0 && (
                      <p className="text-muted-foreground p-4">
                        {eligible.data?.data.length
                          ? "All assessments on this page are selected. Browse other pages or remove an item from Selected."
                          : "No unlinked finalized assessments found."}
                      </p>
                    )}
                  </div>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t p-3">
                <Button
                  type="button"
                  variant="outline"
                  disabled={page === 1 || eligible.isFetching}
                  onClick={() => setPage(page - 1)}
                >
                  Previous
                </Button>
                <span className="text-muted-foreground text-xs">
                  Page {page} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  disabled={
                    !eligible.data || page >= totalPages || eligible.isFetching
                  }
                  onClick={() => setPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
            <div className="min-w-0 overflow-hidden rounded-lg border">
              <div className="bg-muted/30 space-y-3 border-b p-4">
                <h3 className="font-medium">
                  Selected assessments ({selectedRows.length})
                </h3>
                <Input
                  aria-label="Search selected assessments"
                  placeholder="Find in selected assessments..."
                  value={selectedSearch}
                  onChange={(event) => setSelectedSearch(event.target.value)}
                />
                <p className="text-muted-foreground flex h-8 items-center text-xs">
                  {selectedSearch
                    ? filteredSelected.length +
                      " matching of " +
                      selectedRows.length +
                      " selected"
                    : "Selections stay saved while you browse pages."}
                </p>
              </div>
              <div className="h-80 overflow-auto">
                {!filteredSelected.length && (
                  <p className="text-muted-foreground p-8 text-center text-sm">
                    {selectedSearch
                      ? "No selected assessments match your search."
                      : "Select assessments from the available list."}
                  </p>
                )}
                {filteredSelected.map(({ record }) => (
                  <div
                    key={record._id}
                    className="flex items-start justify-between gap-3 border-b p-4 last:border-b-0"
                  >
                    <div className="min-w-0 text-sm">
                      <p className="font-medium wrap-break-word">
                        {record.supplierName}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs wrap-break-word">
                        {record.invoiceNo || "No invoice number"}
                      </p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {record.invoiceDate?.slice(0, 10) || "Assessment"} / ID{" "}
                        {record._id.slice(-6)}
                      </p>
                      <p className="mt-2 font-medium tabular-nums">
                        BDT {money(amount(record))}
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={saving}
                      aria-label={
                        "Remove " +
                        record.supplierName +
                        " " +
                        (record.invoiceNo || record._id)
                      }
                      onClick={() =>
                        setSelected((current) => {
                          const next = { ...current };
                          delete next[record._id];
                          return next;
                        })
                      }
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
              <div className="bg-primary/5 flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-sm">
                <span>Selected total</span>
                <strong className="tabular-nums">BDT {money(allocated)}</strong>
              </div>
            </div>
          </div>
        </section>
        <div className="bg-muted rounded-md p-4 text-sm">
          <p>
            Linked amount: <strong>BDT {money(allocated)}</strong>
          </p>
          <p>
            Unallocated balance: BDT{" "}
            {money(Number(form.totalAmount || 0) - allocated)}
          </p>
          <p className="text-muted-foreground mt-2">
            Review before saving. Previously issued certificates retain their
            original details. Changes apply to future certificates.
          </p>
        </div>
        <Button
          disabled={
            saving ||
            !selectedRows.length ||
            selectedRows.length > 500 ||
            allocated > Number(form.totalAmount)
          }
        >
          {saving
            ? "Saving…"
            : editing
              ? "Update challan and links"
              : "Save challan and links"}
        </Button>
      </form>
    </div>
  );
}
