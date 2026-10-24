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
import { useRef } from "react";
import { ClipboardCopy } from "lucide-react";
import { toast } from "sonner";

type AssessmentSummary = Pick<
  IVdsTds,
  | "invoiceAmount"
  | "vdsAmount"
  | "tdsAmount"
  | "netPayableAmount"
  | "isIncludedInVat"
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

// Copy plain text for compatibility with desktop PDF text editors.
const copyText = async (text: string, container: HTMLElement) => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Try selection-based copying when clipboard access is unavailable.
    }
  }

  const previousFocus = document.activeElement;
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.readOnly = true;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  // Keep focus inside the modal; its focus trap blocks body-level textareas.
  container.appendChild(textarea);
  try {
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    if (!document.execCommand("copy")) throw new Error("Clipboard copy failed");
  } finally {
    textarea.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  }
};

export function VdsTdsCreatedDialog({
  assessment,
  onGoToRegister,
}: VdsTdsCreatedDialogProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const vdsLabel = `VDS (${assessment?.isIncludedInVat ? "Included" : "Excluded"})`;

  const handleCopy = async () => {
    if (!assessment || !contentRef.current) return;

    const summary = [
      `Invoice Value: BDT ${formatAmount(assessment.invoiceAmount)}`,
      `${vdsLabel}: BDT ${formatAmount(assessment.vdsAmount)}`,
      `TDS: BDT ${formatAmount(assessment.tdsAmount)}`,
      `Net Payable: BDT ${formatAmount(assessment.netPayableAmount)}`,
    ].join("\r\n");

    try {
      await copyText(summary, contentRef.current);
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
    ["TDS", assessment?.tdsAmount],
    ["Net Payable", assessment?.netPayableAmount],
  ] as const;

  return (
    <Dialog open={Boolean(assessment)}>
      <DialogContent
        ref={contentRef}
        className="sm:max-w-md"
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>VDS/TDS created successfully</DialogTitle>
          <DialogDescription>
            Review the saved calculation, then copy it or go to the VDS/TDS
            register. Copied amounts use BDT for PDF compatibility.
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
