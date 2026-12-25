"use client";

import { redirect } from "next/navigation";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { usePermission } from "@/hooks/use-permission";
import { getVisibleSettingsSections } from "../components/navigation";

export default function SettingsPage() {
  const { hasPermission } = usePermission();
  const [firstSection] = getVisibleSettingsSections(hasPermission);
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
