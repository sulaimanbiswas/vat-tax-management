"use client";

import { useId, useRef, useState } from "react";
import { Download, Loader2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  customPaperDimensions,
  defaultDocumentOutput,
  fitsPaper,
  marginEdges,
  maxPaperMargin,
  orientPaper,
  paperSizeNames,
  paperSizes,
  tdsReturnPapers,
  uniformPaperMargins,
  type DocumentOutputSettings,
  type PaperMargins,
  type PaperSize,
  type PrintOrientation,
} from "@/lib/paper-sizes";
import { printDocument } from "@/modules/pdf/browser-output";
import { downloadDocumentPdf } from "@/modules/pdf/browser-pdf";

type Action = "print" | "download";
type MarginInput = Record<keyof PaperMargins, string>;

const marginInputs = ({
  top,
  right,
  bottom,
  left,
}: PaperMargins): MarginInput => ({
  top: String(top),
  right: String(right),
  bottom: String(bottom),
  left: String(left),
});

export function DocumentOutputActions({
  settings,
  loadSettings,
  getDocument,
  filename,
  disabled,
  allowOriginal = false,
}: {
  settings?: Partial<DocumentOutputSettings>;
  loadSettings?: () => Promise<DocumentOutputSettings | undefined>;
  getDocument?: () => Document | null;
  filename: string;
  disabled?: boolean;
  allowOriginal?: boolean;
}) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement | null>(null);
  const requestId = useRef(0);
  const [freshSettings, setFreshSettings] = useState<DocumentOutputSettings>();
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [action, setAction] = useState<Action | null>(null);
  const [paperKey, setPaperKey] = useState("A4");
  const [orientation, setOrientation] = useState<PrintOrientation>("portrait");
  const [marginValues, setMarginValues] = useState<MarginInput>(() =>
    marginInputs(uniformPaperMargins(10)),
  );
  const [fontScale, setFontScale] = useState(100);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const currentSettings = freshSettings ?? settings;
  const customSizes = currentSettings?.customPaperSizes || [];
  const maximumFont = allowOriginal ? 110 : 140;
  const custom = customSizes.find((size) => size.id === paperKey);
  const paper =
    paperKey === "original"
      ? undefined
      : orientPaper(
          custom
            ? customPaperDimensions(custom)
            : paperSizes[paperKey as PaperSize] || paperSizes.A4,
          orientation,
        );
  const margins: PaperMargins = {
    top: Number.parseFloat(marginValues.top),
    right: Number.parseFloat(marginValues.right),
    bottom: Number.parseFloat(marginValues.bottom),
    left: Number.parseFloat(marginValues.left),
  };
  const valid = paper
    ? fitsPaper(paper, margins)
    : Object.values(tdsReturnPapers).every((size) => fitsPaper(size, margins));

  const reset = (defaults = currentSettings) => {
    const selected = defaults?.customPaperSizes?.find(
      ({ id }) => id === defaults.customPaperSizeId,
    );
    setPaperKey(selected?.id || defaults?.paperSize || "A4");
    setOrientation(defaults?.orientation || "portrait");
    setMarginValues(marginInputs(defaultDocumentOutput(defaults).margins));
    setFontScale(100);
    setError("");
  };

  const close = () => {
    requestId.current += 1;
    setLoadingSettings(false);
    setAction(null);
  };

  const open = async (mode: Action, button: HTMLButtonElement) => {
    trigger.current = button;
    reset();
    setAction(mode);
    if (!loadSettings) return;
    const request = ++requestId.current;
    setLoadingSettings(true);
    try {
      const latest = await loadSettings();
      if (request !== requestId.current) return;
      setFreshSettings(latest);
      reset(latest ?? settings);
    } catch {
      if (request === requestId.current)
        setError(
          "Could not refresh paper sizes. The last loaded sizes are still available.",
        );
    } finally {
      if (request === requestId.current) setLoadingSettings(false);
    }
  };

  const changePaper = (value: string) => {
    const selected = customSizes.find(({ id }) => id === value);
    setPaperKey(value);
    setMarginValues(
      marginInputs(
        selected?.margins ||
          uniformPaperMargins(
            value === "original" ? 0 : (currentSettings?.marginMm ?? 10),
          ),
      ),
    );
  };

  const submit = async () => {
    const source = getDocument ? getDocument() : document;
    if (!action || !valid || busy || loadingSettings) return;
    setBusy(true);
    setError("");
    try {
      if (!source) throw new Error("The document is not ready.");
      const options = { paper, margins, fontScale };
      if (action === "print") await printDocument(source, options);
      else await downloadDocumentPdf(source, filename, options);
      setAction(null);
    } catch {
      setError(
        action === "print"
          ? "Could not open the print dialog. Please try again."
          : "Could not prepare the PDF. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="outline"
        disabled={disabled || busy}
        onClick={(event) => open("print", event.currentTarget)}
      >
        <Printer className="size-4" /> Print
      </Button>
      <Button
        type="button"
        disabled={disabled || busy}
        onClick={(event) => open("download", event.currentTarget)}
      >
        <Download className="size-4" /> Download PDF
      </Button>
      <Dialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open && !busy) close();
        }}
      >
        <DialogContent
          className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
          showCloseButton={!busy}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            trigger.current?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {action === "print" ? "Print document" : "Download PDF"}
            </DialogTitle>
            <DialogDescription>
              Adjust the paper and text for this output.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
            className="space-y-4"
          >
            {loadingSettings && (
              <p role="status" className="text-muted-foreground text-sm">
                Loading saved paper sizes…
              </p>
            )}
            <fieldset
              disabled={busy || loadingSettings}
              className="min-w-0 space-y-4"
            >
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor={`${id}-paper`}>Paper size</Label>
                  <Select
                    value={paperKey}
                    onValueChange={changePaper}
                    disabled={busy || loadingSettings}
                  >
                    <SelectTrigger id={`${id}-paper`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {allowOriginal && (
                        <SelectItem value="original">
                          Original schedule sizes
                        </SelectItem>
                      )}
                      {paperSizeNames.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                      {customSizes.length > 0 && (
                        <SelectGroup>
                          <SelectLabel>Custom paper sizes</SelectLabel>
                          {customSizes.map(({ id, name }) => (
                            <SelectItem key={id} value={id}>
                              {name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor={`${id}-orientation`}>Orientation</Label>
                  <Select
                    value={orientation}
                    disabled={!paper || busy || loadingSettings}
                    onValueChange={(value) =>
                      setOrientation(value as PrintOrientation)
                    }
                  >
                    <SelectTrigger id={`${id}-orientation`} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="portrait">Portrait</SelectItem>
                      <SelectItem value="landscape">Landscape</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="bg-muted/40 flex min-h-24 items-center gap-4 rounded-lg border px-4 py-2">
                {paper && (
                  <div
                    aria-hidden="true"
                    className="bg-background relative shrink-0 border shadow-sm"
                    style={{
                      width: 64 * Math.min(1, paper[0] / paper[1]),
                      height: 64 * Math.min(1, paper[1] / paper[0]),
                    }}
                  >
                    {valid && (
                      <div
                        className="border-primary/60 bg-primary/10 absolute border border-dashed"
                        style={{
                          top: `${(100 * margins.top) / paper[1]}%`,
                          right: `${(100 * margins.right) / paper[0]}%`,
                          bottom: `${(100 * margins.bottom) / paper[1]}%`,
                          left: `${(100 * margins.left) / paper[0]}%`,
                        }}
                      />
                    )}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium">
                    {paper
                      ? `${paper[0]} × ${paper[1]} mm`
                      : "Original schedule sizes"}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {paper
                      ? "The dashed area shows where content will print."
                      : "Each schedule keeps its original paper size and orientation."}
                  </p>
                </div>
              </div>
              <fieldset className="grid grid-cols-2 gap-3 rounded-lg border p-3 sm:grid-cols-4">
                <legend className="px-1 text-xs font-medium">
                  Margins (mm)
                </legend>
                {marginEdges.map((edge) => (
                  <div key={edge} className="space-y-1.5">
                    <Label className="capitalize" htmlFor={`${id}-${edge}`}>
                      {edge}
                    </Label>
                    <Input
                      id={`${id}-${edge}`}
                      type="number"
                      min={0}
                      max={maxPaperMargin}
                      step="any"
                      value={marginValues[edge]}
                      onChange={(event) =>
                        setMarginValues({
                          ...marginValues,
                          [edge]: event.target.value,
                        })
                      }
                    />
                  </div>
                ))}
                {!valid && (
                  <p
                    className="text-destructive col-span-full text-xs"
                    role="alert"
                  >
                    Enter margins from 0 to {maxPaperMargin} mm and leave at
                    least 35 mm of printable width and height.
                  </p>
                )}
              </fieldset>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor={`${id}-font`}>Font size</Label>
                  <output
                    htmlFor={`${id}-font`}
                    className="text-sm tabular-nums"
                  >
                    {fontScale}%
                  </output>
                </div>
                <input
                  id={`${id}-font`}
                  type="range"
                  className="accent-primary w-full"
                  min={70}
                  max={maximumFont}
                  step={5}
                  value={fontScale}
                  onChange={(event) => setFontScale(event.target.valueAsNumber)}
                />
                <p className="text-muted-foreground text-xs">
                  100% uses the document’s original text size.
                </p>
              </div>
            </fieldset>
            {error && (
              <p role="alert" className="text-destructive text-sm">
                {error}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                disabled={busy || loadingSettings}
                onClick={() => reset()}
              >
                Reset
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={busy}
                onClick={close}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={busy || loadingSettings || !valid}
              >
                {busy && <Loader2 className="size-4 animate-spin" />}
                {busy
                  ? "Preparing…"
                  : action === "print"
                    ? "Continue to print"
                    : "Download PDF"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
