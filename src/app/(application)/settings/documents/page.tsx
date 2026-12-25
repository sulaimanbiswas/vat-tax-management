import { Metadata } from "next";
import PermissionGuard from "@/components/guard/permission-guard";
import { settingsPermissions } from "@/constants/settings-permissions";
import DocumentSettingsForm from "./components/document-settings-form";

export const metadata: Metadata = {
  title: "Document Settings",
  description: "Manage statutory document numbering, assets and compliance.",
};

export default function DocumentSettingsPage() {
  return (
    <PermissionGuard permissions={settingsPermissions.document.view}>
      <DocumentSettingsForm />
    </PermissionGuard>
  );
}
