"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { RotateCcw, Undo2 } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "@/components/partial/confirm-dialog";
import {
  fetchUndoableSupplierPsrResets,
  resetOutdatedSupplierPsr,
  undoSupplierPsrReset,
} from "@/services/supplier.service";

const resetHistoryKey = ["supplier-psr-resets"];
const dateTime = new Intl.DateTimeFormat("en-BD", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Dhaka",
});
const errorDetail = (error: unknown) =>
  isAxiosError(error) ? error.response?.data?.message : undefined;
const supplierLabel = (count: number) =>
  `${count} ${count === 1 ? "supplier" : "suppliers"}`;

export default function SupplierPsrSettings() {
  const queryClient = useQueryClient();
  const [resetOpen, setResetOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const [undoBatch, setUndoBatch] = useState<{
    batchId: string;
    supplierCount: number;
  } | null>(null);
  const history = useQuery({
    queryKey: resetHistoryKey,
    queryFn: ({ signal }) => fetchUndoableSupplierPsrResets(signal),
    refetchInterval: 60_000,
  });

  const refreshSuppliers = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: resetHistoryKey }),
      queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
      queryClient.invalidateQueries({ queryKey: ["supplier"] }),
    ]);

  const reset = useMutation({
    mutationFn: resetOutdatedSupplierPsr,
    onSuccess: async ({ data: { updatedCount, financialYear } }) => {
      setResetOpen(false);
      setConfirmation("");
      toast.success(
        updatedCount
          ? `PSR reset for ${supplierLabel(updatedCount)}.`
          : "No outdated supplier PSR to reset.",
        {
          description: `Current assessment year is ${financialYear}.`,
        },
      );
      await refreshSuppliers();
    },
    onError: (error) =>
      toast.error("Could not reset supplier PSR.", {
        description: errorDetail(error),
      }),
  });

  const undo = useMutation({
    mutationFn: undoSupplierPsrReset,
    onSuccess: async ({ data: { restoredCount } }) => {
      toast.success(`PSR restored for ${supplierLabel(restoredCount)}.`);
      await refreshSuppliers();
    },
    onError: async (error) => {
      toast.error("Could not undo the PSR reset.", {
        description: errorDetail(error),
      });
      await queryClient.invalidateQueries({ queryKey: resetHistoryKey });
    },
  });
  const busy = reset.isPending || undo.isPending;

  return (
    <div className="mx-auto w-full max-w-4xl space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">
        Supplier PSR Settings
      </h1>

      <Card>
        <CardHeader>
          <CardTitle>Reset outdated PSR</CardTitle>
          <CardDescription>
            Set PSR Submit to No for suppliers whose saved PSR is outside the
            current assessment year.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw />
            Reset Outdated PSR
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Undo a reset</CardTitle>
          <CardDescription>
            Each reset can be undone for one month. Suppliers whose PSR was
            edited after the reset are skipped.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {history.isPending ? (
            <p role="status" className="text-muted-foreground text-sm">
              Loading resets…
            </p>
          ) : history.isError ? (
            <div className="flex items-center gap-3">
              <p role="alert" className="text-sm">
                Could not load reset history.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => history.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !history.data?.data.length ? (
            <p className="text-muted-foreground text-sm">
              No resets are available to undo.
            </p>
          ) : (
            <ul className="divide-y rounded-md border">
              {history.data.data.map((batch) => (
                <li
                  key={batch.batchId}
                  className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {supplierLabel(batch.supplierCount)} ·{" "}
                      {dateTime.format(new Date(batch.resetAt))}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      FY {batch.financialYear} · Undo until{" "}
                      {dateTime.format(new Date(batch.expiresAt))} (Dhaka time)
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    onClick={() => setUndoBatch(batch)}
                  >
                    <Undo2 />
                    Undo reset
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={resetOpen}
        onOpenChange={(open) => {
          if (!reset.isPending) {
            setResetOpen(open);
            if (!open) setConfirmation("");
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset outdated supplier PSR?</AlertDialogTitle>
            <AlertDialogDescription>
              This changes PSR Submit to No for all suppliers with outdated PSR.
              You can undo this reset for one month.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (confirmation === "confirm" && !busy)
                reset.mutate(confirmation);
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="psr-reset-confirmation">
                Type <strong>&ldquo;confirm&ldquo;</strong> to continue
              </Label>
              <Input
                id="psr-reset-confirmation"
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                disabled={reset.isPending}
                autoComplete="off"
                autoCapitalize="none"
                spellCheck={false}
              />
            </div>
            <AlertDialogFooter>
              <AlertDialogCancel
                type="button"
                variant="outline"
                disabled={reset.isPending}
              >
                Cancel
              </AlertDialogCancel>
              <Button
                type="submit"
                variant="destructive"
                disabled={confirmation !== "confirm" || busy}
              >
                {reset.isPending ? "Resetting…" : "Reset PSR"}
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>

      <ConfirmDialog
        isOpen={Boolean(undoBatch)}
        onClose={() => setUndoBatch(null)}
        onConfirm={() => {
          if (undoBatch && !busy) undo.mutate(undoBatch.batchId);
        }}
        title="Undo this PSR reset?"
        description="Restore PSR Submit to Yes for the suppliers still eligible in this reset."
        confirmText="Undo reset"
      />
    </div>
  );
}
