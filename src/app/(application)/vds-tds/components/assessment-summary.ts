import type { IVdsTds } from "@/modules/vds-tds/vds-tds.interface";

export type AssessmentSummary = Pick<
  IVdsTds,
  | "invoiceAmount"
  | "vdsAmount"
  | "tdsAmount"
  | "netPayableAmount"
  | "isIncludedInVat"
  | "vatRate"
  | "taxRate"
>;

const formatAmount = (value?: number) =>
  Number(value || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

// Copy plain text for compatibility with desktop PDF text editors.
export const copyText = async (
  text: string,
  container: HTMLElement = document.body,
) => {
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

export function formatAssessmentSummary(assessment: AssessmentSummary) {
  const vdsLabel =
    "VDS (" +
    (assessment.isIncludedInVat ? "Included" : "Excluded") +
    ", " +
    (assessment.vatRate ?? 0) +
    "%)";
  const tdsLabel = "TDS (" + (assessment.taxRate ?? 0) + "%)";
  return [
    `Invoice Value: BDT ${formatAmount(assessment.invoiceAmount)}`,
    `${vdsLabel}: BDT ${formatAmount(assessment.vdsAmount)}`,
    `${tdsLabel}: BDT ${formatAmount(assessment.tdsAmount)}`,
    `Net Payable: BDT ${formatAmount(assessment.netPayableAmount)}`,
  ].join("\r\n");
}
