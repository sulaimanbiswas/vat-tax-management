"use client";

import { ReactNode } from "react";
import { usePermission } from "@/hooks/usePermission";

interface ProtectProps {
  children: ReactNode;
  permissions: string[];
  fallback?: ReactNode;
}

export default function Protect({
  children,
  permissions,
  fallback = null,
}: ProtectProps) {
  const { hasAnyPermission } = usePermission();

  if (!hasAnyPermission(permissions)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
