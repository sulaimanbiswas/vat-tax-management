"use client";

import { useSiteFormatting } from "@/hooks/use-site-formatting";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { toast } from "sonner";
import api from "@/config/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Protect from "@/components/guard/protect";
import { PERMISSIONS } from "@/constants/permission";
import {
  errorMessage,
  money,
  refreshChallans,
  type Result,
  type SavedChallan,
} from "./challan-client";

export default function Challans() {
  const { formatDate } = useSiteFormatting();
  const client = useQueryClient();
  const [deleting, setDeleting] = useState<string | null>(null);
  const [listSearch, setListSearch] = useState("");
  const [listPage, setListPage] = useState(1);
  const list = useQuery({
    queryKey: ["challans", listPage, listSearch],
    queryFn: async () =>
      (
        await api.get<Result<SavedChallan>>("/challan", {
          params: { page: listPage, search: listSearch },
        })
      ).data,
  });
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
          <Button asChild>
            <Link href="/challans/create">Add challan</Link>
          </Button>
        </Protect>
      </div>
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
                {challan.taxType.toUpperCase()} · {formatDate(challan.date)} ·{" "}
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
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/challans/edit/${challan._id}`}>Edit</Link>
                    </Button>
                  </Protect>
                  <Protect permissions={[PERMISSIONS.DELETE_CHALLAN]}>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={deleting !== null}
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
                          toast.success("Challan deleted");
                          await refreshChallans(client);
                        } catch (error) {
                          toast.error(
                            errorMessage(error, "Could not delete challan"),
                          );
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
