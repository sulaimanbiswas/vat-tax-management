import { Monitor } from "lucide-react";

interface DeviceDetailsProps {
  device?: string;
  browser?: string;
  os?: string;
  userAgent?: string;
}

export function DeviceDetails({
  device,
  browser,
  os,
  userAgent,
}: DeviceDetailsProps) {
  const environment = [browser, os].filter(Boolean).join(" · ");

  return (
    <div
      className="flex min-w-52 items-start gap-2.5"
      title={userAgent || undefined}
    >
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
        <Monitor className="size-3.5" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-sm font-medium">
          {device || "Unknown device"}
        </span>
        <span className="line-clamp-2 text-xs text-muted-foreground">
          {environment || "Browser and OS unavailable"}
        </span>
      </span>
    </div>
  );
}
