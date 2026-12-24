"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "@/config/axios";
import { downloadTdsReturnPdf } from "@/modules/pdf/browser-pdf";

export default function TdsReturnPage() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const {
    data: html,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["tds-return-preview"],
    queryFn: async ({ signal }) =>
      (
        await api.get<string>("/vds-tds/tds-return?preview=embedded", {
          signal,
        })
      ).data,
  });

  const download = async () => {
    const document = frame.current?.contentDocument;
    if (!document) return;
    setDownloading(true);
    setDownloadError("");
    try {
      await downloadTdsReturnPdf(document);
    } catch {
      setDownloadError("Could not download the PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">TDS Return</h1>
        <Button disabled={!ready || downloading || isError} onClick={download}>
          <Download className="size-4" />
          {downloading ? "Preparing PDF…" : "Download PDF"}
        </Button>
      </header>
      <p className="text-muted-foreground text-sm">
        The preview uses the saved company information and sample schedules.
      </p>
      {isPending && <p role="status">Loading TDS Return…</p>}
      {isError && <p role="alert">Could not load the TDS Return.</p>}
      {downloadError && <p role="alert">{downloadError}</p>}
      {html && (
        <iframe
          ref={frame}
          title="TDS Return preview"
          sandbox="allow-same-origin"
          srcDoc={html}
          onLoad={() =>
            setReady(
              Boolean(frame.current?.contentDocument?.querySelector(".sheet")),
            )
          }
          className="h-[75vh] w-full rounded-md border"
        />
      )}
    </section>
  );
}
