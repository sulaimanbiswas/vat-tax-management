import { Metadata } from "next";
import PermissionGuard from "@/components/guard/permission-guard";
import { settingsPermissions } from "@/constants/settings-permissions";
import CompanySettingsForm from "../settings/components/company-settings-form";

export const metadata: Metadata = {
  title: "Company Settings",
  description:
    "Manage legal entity, VAT, NBR, officer and banking information.",
};

export default function CompanySettingsPage() {
  return (
    <PermissionGuard permissions={settingsPermissions.company.view}>
      <CompanySettingsForm />
    </PermissionGuard>
  );
}
