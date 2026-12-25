"use client";

import { redirect } from "next/navigation";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { useAuth } from "@/context/auth-context";
import { usePermission } from "@/hooks/use-permission";
import { getVisibleSettingsSections } from "../components/navigation";

export default function SettingsPage() {
  const { hasPermission } = usePermission();
  const { user } = useAuth();
  const [firstSection] = getVisibleSettingsSections(
    hasPermission,
    user?.type === "admin",
  );
  if (firstSection) redirect(firstSection.url);

  return (
    <Empty>
      <EmptyHeader>
        <EmptyTitle>Settings unavailable</EmptyTitle>
        <EmptyDescription>
          Your role does not have access to any settings section.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
