import { Metadata } from "next";
import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import CompanySettingsForm from "../settings/components/company-settings-form";

export const metadata: Metadata = {
  title: "Company Settings",
  description:
    "Manage legal entity, VAT, NBR, officer and banking information.",
};

export default function CompanySettingsPage() {
  return (
    <PermissionGuard
      permissions={[
        PERMISSIONS.READ_COMPANY_SETTINGS,
        PERMISSIONS.UPDATE_COMPANY_SETTINGS,
        PERMISSIONS.READ_ALL_VDS_TDS,
      ]}
    >
      <CompanySettingsForm />
    </PermissionGuard>
  );
}
