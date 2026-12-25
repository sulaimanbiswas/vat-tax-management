"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  CircleAlert,
  ClipboardCheck,
  History,
  Loader2,
  RotateCcw,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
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
    financialYear: string;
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
  });

  const undo = useMutation({
    mutationFn: undoSupplierPsrReset,
    onSuccess: async ({ data: { restoredCount } }) => {
      setUndoBatch(null);
      toast.success(`PSR restored for ${supplierLabel(restoredCount)}.`);
      await refreshSuppliers();
    },
    onError: async () => {
      await queryClient.invalidateQueries({ queryKey: resetHistoryKey });
    },
  });
  const busy = reset.isPending || undo.isPending;

  return (
    <div className="space-y-6 pb-12">
      <header className="bg-card rounded-xl border p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="bg-primary text-primary-foreground shrink-0 rounded-xl p-3">
            <ClipboardCheck className="size-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Supplier PSR Settings
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Manage supplier proof of submission of return (PSR) records by
              assessment year.
            </p>
          </div>
        </div>
      </header>

      <Card className="border-border/70 shadow-sm">
        <CardHeader className="bg-muted/25 border-b">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary shrink-0 rounded-lg p-2">
              <RotateCcw className="size-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base">Reset outdated PSR</CardTitle>
              <CardDescription className="mt-1">
                Set PSR Submit to No for suppliers whose saved PSR is outside
                the current assessment year.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-sm">
            The reset can be undone for one month.
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            className="shrink-0"
            onClick={() => {
              reset.reset();
              setResetOpen(true);
            }}
          >
            <RotateCcw className="size-4" />
            Reset outdated PSR
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border/70 shadow-sm">
        <CardHeader className="bg-muted/25 border-b">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary shrink-0 rounded-lg p-2">
              <History className="size-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base">Reset history</CardTitle>
              <CardDescription className="mt-1">
                Undo an eligible reset. Suppliers whose PSR was edited after
                that reset are skipped.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="py-5">
          {history.isPending ? (
            <p
              role="status"
              className="text-muted-foreground flex items-center gap-2 text-sm"
            >
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Loading resets…
            </p>
          ) : history.isError ? (
            <div className="flex flex-wrap items-center gap-3">
              <p
                role="alert"
                className="text-destructive flex items-center gap-2 text-sm"
              >
                <CircleAlert className="size-4" aria-hidden="true" />
                Could not load reset history.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={history.isFetching}
                onClick={() => history.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !history.data?.data.length ? (
            <div className="border-border/70 text-muted-foreground rounded-lg border border-dashed px-4 py-6 text-center text-sm">
              No resets are available to undo.
            </div>
          ) : (
            <ul className="divide-y rounded-md border">
              {history.data.data.map((batch) => (
                <li
                  key={batch.batchId}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-medium">
                      {supplierLabel(batch.supplierCount)} · AY{" "}
                      {batch.financialYear}
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Reset on{" "}
                      <time dateTime={batch.resetAt}>
                        {dateTime.format(new Date(batch.resetAt))}
                      </time>
                    </p>
                    <p className="text-muted-foreground text-xs">
                      Undo until{" "}
                      <time dateTime={batch.expiresAt}>
                        {dateTime.format(new Date(batch.expiresAt))}
                      </time>{" "}
                      (Dhaka time)
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    className="shrink-0"
                    onClick={() => {
                      undo.reset();
                      setUndoBatch(batch);
                    }}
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
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <RotateCcw aria-hidden="true" />
            </AlertDialogMedia>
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
                Type <strong>confirm</strong> to continue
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
              {reset.isError && (
                <p role="alert" className="text-destructive text-sm">
                  {errorDetail(reset.error) || "Could not reset supplier PSR."}
                </p>
              )}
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

      <AlertDialog
        open={Boolean(undoBatch)}
        onOpenChange={(open) => {
          if (!open && !undo.isPending) setUndoBatch(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-primary/10 text-primary">
              <Undo2 aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>Undo this PSR reset?</AlertDialogTitle>
            <AlertDialogDescription>
              Restore PSR Submit to Yes for eligible suppliers in the{" "}
              {undoBatch?.financialYear} reset of{" "}
              {supplierLabel(undoBatch?.supplierCount ?? 0)}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {undo.isError && (
            <p role="alert" className="text-destructive text-sm">
              {errorDetail(undo.error) || "Could not undo the PSR reset."}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel variant="outline" disabled={undo.isPending}>
              Cancel
            </AlertDialogCancel>
            <Button
              type="button"
              disabled={busy}
              onClick={() => {
                if (undoBatch && !busy) undo.mutate(undoBatch.batchId);
              }}
            >
              {undo.isPending ? "Restoring…" : "Undo reset"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
