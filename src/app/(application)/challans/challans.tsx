"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import api from "@/config/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Protect from "@/components/guard/protect";
import { PERMISSIONS } from "@/constants/permission";
import { toast } from "sonner";
import Link from "next/link";

type Assessment = {
  _id: string;
  supplierName: string;
  invoiceNo?: string;
  invoiceDate?: string;
  tdsAmount: number;
  vdsAmount: number;
};
type SavedChallan = {
  revision?: number;
  _id: string;
  number: string;
  date: string;
  bank: string;
  branch?: string;
  taxType: "tds" | "vds";
  totalAmount: number;
  remarks?: string;
  records: {
    sourceRecordId: string;
    supplierName: string;
    invoiceNo: string;
    amount: number;
    deductionDate: string;
  }[];
};
type Result<T> = {
  data: T[];
  meta: { total: number; limit: number; page: number };
};
const money = (value: number) =>
  value.toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
const errorMessage = (error: unknown) =>
  isAxiosError(error)
    ? error.response?.data?.message || "Unable to save challan"
    : "Unable to save challan";

export default function Challans() {
  const client = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<SavedChallan | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [taxType, setTaxType] = useState<"tds" | "vds">("tds");
  const [search, setSearch] = useState("");
  const [selectedSearch, setSelectedSearch] = useState("");
  const [listSearch, setListSearch] = useState("");
  const [page, setPage] = useState(1);
  const [listPage, setListPage] = useState(1);
  const [selected, setSelected] = useState<
    Record<string, { record: Assessment }>
  >({});
  const [form, setForm] = useState({
    number: "",
    date: "",
    bank: "",
    branch: "",
    totalAmount: "",
    remarks: "",
  });
  const list = useQuery({
    queryKey: ["challans", listPage, listSearch],
    queryFn: async () =>
      (
        await api.get<Result<SavedChallan>>("/challan", {
          params: { page: listPage, search: listSearch },
        })
      ).data,
  });
  const eligible = useQuery({
    queryKey: ["challan-eligible", taxType, search, page, editing?._id],
    enabled: creating,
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
  const resetForm = () => {
    setEditing(null);
    setSelected({});
    setSelectedSearch("");
    setSearch("");
    setPage(1);
    setForm({
      number: "",
      date: "",
      bank: "",
      branch: "",
      totalAmount: "",
      remarks: "",
    });
  };
  const refresh = () =>
    Promise.all([
      client.invalidateQueries({ queryKey: ["challans"] }),
      client.invalidateQueries({ queryKey: ["vds-tds"] }),
      client.invalidateQueries({ queryKey: ["challan-eligible"] }),
    ]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Challans</h1>
          <p className="text-muted-foreground text-sm">
            Record treasury deposits and link multiple finalized VDS/TDS
            assessments.
          </p>
        </div>
        <Protect permissions={[PERMISSIONS.CREATE_VDS_TDS]}>
          <Button
            disabled={saving}
            onClick={() => {
              resetForm();
              setCreating(!creating);
            }}
          >
            {creating ? "Close form" : "Add challan"}
          </Button>
        </Protect>
      </div>
      {creating && (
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
                  revision: editing.revision || 0,
                });
              else await api.post("/challan", payload);
              toast.success(
                "Challan saved. Linked certificates will use these deposit details.",
              );
              setCreating(false);
              resetForm();
              await refresh();
            } catch (error) {
              toast.error(errorMessage(error));
            } finally {
              setSaving(false);
            }
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium">
              {editing ? `Edit challan: ${editing.number}` : "Deposit details"}
            </h2>
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={() => {
                setCreating(false);
                resetForm();
              }}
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
          <section
            className="space-y-4"
            aria-labelledby="link-assessments-title"
          >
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
              amount. The assessment creation date is used as the deduction
              date. TDS and VDS use separate challans.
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
                      !eligible.data ||
                      page >= totalPages ||
                      eligible.isFetching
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
                          {record.invoiceDate?.slice(0, 10) || "Assessment"} /
                          ID {record._id.slice(-6)}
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
                  <strong className="tabular-nums">
                    BDT {money(allocated)}
                  </strong>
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
      )}
      <div className="space-y-4">
        <Input
          aria-label="Search saved challans"
          placeholder="Search challan number…"
          value={listSearch}
          onChange={(event) => {
            setListSearch(event.target.value);
            setListPage(1);
          }}
        />
        {list.isLoading ? (
          <p>Loading challans…</p>
        ) : list.isError ? (
          <p role="alert">
            Could not load challans.{" "}
            <Button variant="outline" onClick={() => list.refetch()}>
              Retry
            </Button>
          </p>
        ) : list.data?.data.length === 0 ? (
          <p className="text-muted-foreground rounded-lg border p-8 text-center">
            No challans found. Add a deposit to link your VDS/TDS records.
          </p>
        ) : (
          list.data?.data.map((challan) => (
            <details
              key={challan._id}
              className="bg-card rounded-lg border p-4"
            >
              <summary className="cursor-pointer">
                <strong>{challan.number}</strong> ·{" "}
                {challan.taxType.toUpperCase()} · {challan.date} ·{" "}
                {challan.bank}
                <span className="ml-3 font-medium">
                  BDT {money(challan.totalAmount)}
                </span>
                <span className="text-muted-foreground ml-3 text-sm">
                  {challan.records.length} linked assessments
                </span>
              </summary>
              <div className="mt-4 space-y-2 text-sm">
                <div className="flex gap-2">
                  <Protect permissions={[PERMISSIONS.UPDATE_CHALLAN]}>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={saving || deleting !== null}
                      onClick={() => {
                        setEditing(challan);
                        setCreating(true);
                        setTaxType(challan.taxType);
                        setSearch("");
                        setSelectedSearch("");
                        setPage(1);
                        setForm({
                          number: challan.number,
                          date: challan.date,
                          bank: challan.bank,
                          branch: challan.branch || "",
                          totalAmount: String(challan.totalAmount),
                          remarks: challan.remarks || "",
                        });
                        setSelected(
                          Object.fromEntries(
                            challan.records.map((row) => [
                              row.sourceRecordId,
                              {
                                record: {
                                  _id: row.sourceRecordId,
                                  supplierName: row.supplierName,
                                  invoiceNo: row.invoiceNo,
                                  tdsAmount:
                                    challan.taxType === "tds" ? row.amount : 0,
                                  vdsAmount:
                                    challan.taxType === "vds" ? row.amount : 0,
                                },
                              },
                            ]),
                          ),
                        );
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                    >
                      Edit
                    </Button>
                  </Protect>
                  <Protect permissions={[PERMISSIONS.DELETE_CHALLAN]}>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={saving || deleting !== null}
                      onClick={async () => {
                        if (
                          !window.confirm(
                            `Delete challan ${challan.number}? Its assessment links will be removed. Previously issued certificates will retain their saved details.`,
                          )
                        )
                          return;
                        setDeleting(challan._id);
                        try {
                          await api.delete(`/challan/${challan._id}`, {
                            data: { revision: challan.revision || 0 },
                          });
                          if (editing?._id === challan._id) {
                            setCreating(false);
                            resetForm();
                          }
                          toast.success("Challan deleted");
                          await refresh();
                        } catch (error) {
                          toast.error(errorMessage(error));
                        } finally {
                          setDeleting(null);
                        }
                      }}
                    >
                      {deleting === challan._id ? "Deleting…" : "Delete"}
                    </Button>
                  </Protect>
                </div>
                <p>Branch: {challan.branch || "—"}</p>
                <p>{challan.remarks}</p>
                <div className="overflow-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left">
                        <th className="p-2">Supplier / invoice</th>
                        <th>Deduction date</th>
                        <th className="text-right">Linked amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {challan.records.map((row) => (
                        <tr key={row.sourceRecordId} className="border-b">
                          <td className="p-2">
                            {row.supplierName} · {row.invoiceNo || "—"}
                          </td>
                          <td>{row.deductionDate}</td>
                          <td className="text-right">{money(row.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p>
                  Linked total: BDT{" "}
                  {money(
                    challan.records.reduce(
                      (sum, row) => sum + Math.round(row.amount * 100),
                      0,
                    ) / 100,
                  )}
                </p>
              </div>
            </details>
          ))
        )}
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            disabled={listPage === 1}
            onClick={() => setListPage(listPage - 1)}
          >
            Previous
          </Button>
          <span>Page {listPage}</span>
          <Button
            variant="outline"
            disabled={!list.data || listPage * 25 >= list.data.meta.total}
            onClick={() => setListPage(listPage + 1)}
          >
            Next
          </Button>
          <Link className="ml-auto text-sm underline" href="/vds-tds">
            Go to VDS/TDS assessments
          </Link>
        </div>
      </div>
    </div>
  );
}
