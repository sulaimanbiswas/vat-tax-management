"use client";

import { usePermission } from "@/hooks/use-permission";
import { ReactNode } from "react";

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
  const { hasPermission } = usePermission();

  if (!hasPermission(permissions)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}
