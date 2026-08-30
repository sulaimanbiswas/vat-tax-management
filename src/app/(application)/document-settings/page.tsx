import { Metadata } from "next";
import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import DocumentSettingsForm from "./components/document-settings-form";

export const metadata: Metadata = {
  title: "Document Settings",
  description: "Manage statutory document numbering, assets and compliance.",
};

export default function DocumentSettingsPage() {
  return (
    <PermissionGuard
      permissions={[
        PERMISSIONS.READ_DOCUMENT_SETTINGS,
        PERMISSIONS.UPDATE_DOCUMENT_SETTINGS,
        PERMISSIONS.READ_COMPANY_SETTINGS,
        PERMISSIONS.READ_ALL_VDS_TDS,
      ]}
    >
      <DocumentSettingsForm />
    </PermissionGuard>
  );
}
