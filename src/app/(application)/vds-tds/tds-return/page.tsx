"use client";

import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DocumentOutputActions } from "@/components/partial/document-output-actions";
import type { DocumentOutputSettings } from "@/lib/paper-sizes";
import api from "@/config/axios";

const fetchReturnPreview = async (signal?: AbortSignal) =>
  (await api.get<string>("/vds-tds/tds-return?preview=embedded", { signal }))
    .data;

function readOutputSettings(root: HTMLElement) {
  const value = root.dataset.outputSettings;
  return value ? (JSON.parse(value) as DocumentOutputSettings) : undefined;
}

export default function TdsReturnPage() {
  const frame = useRef<HTMLIFrameElement>(null);
  const [preview, setPreview] = useState<{
    html: string;
    settings?: DocumentOutputSettings;
  }>();
  const {
    data: html,
    isPending,
    isError,
  } = useQuery({
    queryKey: ["tds-return-preview"],
    queryFn: ({ signal }) => fetchReturnPreview(signal),
  });

  return (
    <section className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">TDS Return</h1>
        <div className="flex flex-wrap gap-2">
          <DocumentOutputActions
            allowOriginal
            disabled={!preview || preview.html !== html || isError}
            filename="TDS-Return.pdf"
            settings={preview?.settings}
            loadSettings={async () => {
              const html = await fetchReturnPreview();
              const parsed = new DOMParser().parseFromString(html, "text/html");
              const root = parsed.getElementById("mushak-document");
              return root ? readOutputSettings(root) : undefined;
            }}
            getDocument={() => frame.current?.contentDocument || null}
          />
        </div>
      </header>
      <p className="text-muted-foreground text-sm">
        The preview uses the saved company information and sample schedules.
      </p>
      {isPending && <p role="status">Loading TDS Return…</p>}
      {isError && <p role="alert">Could not load the TDS Return.</p>}
      {html && (
        <iframe
          ref={frame}
          title="TDS Return preview"
          sandbox="allow-same-origin allow-modals"
          srcDoc={html}
          onLoad={() => {
            const root =
              frame.current?.contentDocument?.getElementById("mushak-document");
            if (!root) return;
            setPreview({ html, settings: readOutputSettings(root) });
          }}
          className="h-[75vh] w-full rounded-md border"
        />
      )}
    </section>
  );
}
