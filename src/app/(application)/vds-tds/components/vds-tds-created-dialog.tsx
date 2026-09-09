"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IVdsTds } from "@/modules/vds-tds/vds-tds.interface";
import { ClipboardCopy } from "lucide-react";
import { toast } from "sonner";

type AssessmentSummary = Pick<
  IVdsTds,
  "invoiceAmount" | "vdsAmount" | "tdsAmount" | "netPayableAmount" | "isIncludedInVat"
>;

interface VdsTdsCreatedDialogProps {
  assessment: AssessmentSummary | null;
  onGoToRegister: () => void;
}

const formatAmount = (value?: number) =>
  Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const copyText = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  if (!copied) throw new Error("Clipboard copy failed");
};

export function VdsTdsCreatedDialog({
  assessment,
  onGoToRegister,
}: VdsTdsCreatedDialogProps) {
  const vdsLabel = `VDS (${assessment?.isIncludedInVat ? "Included" : "Excluded"})`;

  const handleCopy = async () => {
    if (!assessment) return;

    const summary = [
      `Invoice Value: tk. ${formatAmount(assessment.invoiceAmount)}`,
      `${vdsLabel}: ${formatAmount(assessment.vdsAmount)}`,
      `TDS : ${formatAmount(assessment.tdsAmount)}`,
      `Net Payable: ${formatAmount(assessment.netPayableAmount)}`,
    ].join("\n");

    try {
      await copyText(summary);
      toast.success("Assessment summary copied to clipboard");
    } catch {
      toast.error("Could not copy the summary", {
        description: "Please allow clipboard access and try again.",
      });
    }
  };

  const rows = [
    ["Invoice Value", assessment?.invoiceAmount],
    [vdsLabel, assessment?.vdsAmount],
    ["TDS Amount", assessment?.tdsAmount],
    ["Net Payable", assessment?.netPayableAmount],
  ] as const;

  return (
    <Dialog open={Boolean(assessment)}>
      <DialogContent
        className="sm:max-w-md"
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>VDS/TDS created successfully</DialogTitle>
          <DialogDescription>
            Review the saved calculation, then copy it or go to the VDS/TDS
            register.
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-hidden rounded-lg border bg-muted/30">
          {rows.map(([label, value], index) => (
            <div
              key={label}
              className={`flex items-center justify-between gap-4 px-4 py-3 ${index ? "border-t" : ""} ${index === 3 ? "bg-primary/10 font-semibold text-primary" : ""}`}
            >
              <span>{label}</span>
              <span className="tabular-nums">৳ {formatAmount(value)}</span>
            </div>
          ))}
        </div>

        <DialogFooter className="grid grid-cols-2 sm:grid-cols-2">
          <Button type="button" variant="outline" onClick={handleCopy}>
            <ClipboardCopy className="size-4" /> Copy
          </Button>
          <Button type="button" onClick={onGoToRegister}>
            Go to VDS/TDS
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
