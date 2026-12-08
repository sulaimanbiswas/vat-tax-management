"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { uploadAsset } from "@/services/upload.service";
import { toast } from "sonner";

export default function UserCertificateAsset({
  id,
  value,
  onChange,
  kind,
}: {
  id: string;
  value?: string;
  onChange: (value: string) => void;
  kind: "authorized-signature" | "official-seal";
}) {
  const [uploading, setUploading] = useState(false);
  return (
    <div className="space-y-2" aria-busy={uploading}>
      <Input
        id={id}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={uploading}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          setUploading(true);
          try {
            const result = await uploadAsset(file, "user-assets", kind);
            if (!result.data?.url) throw new Error("Upload failed");
            onChange(result.data.url);
          } catch {
            toast.error(
              "Could not upload image. Use PNG, JPEG or WebP, up to 2 MB.",
            );
          } finally {
            setUploading(false);
          }
        }}
      />
      {uploading && <p role="status">Uploading…</p>}
      {value && (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={
              kind === "authorized-signature" ? "User signature" : "User seal"
            }
            className="h-20 max-w-48 object-contain"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange("")}
          >
            Remove
          </Button>
        </>
      )}
    </div>
  );
}
