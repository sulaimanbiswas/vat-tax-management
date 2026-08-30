import { Metadata } from "next";
import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import SiteSettingsForm from "./components/site-settings-form";

export const metadata: Metadata = {
  title: "Site Settings",
  description: "Manage site branding, appearance, localization and metadata.",
};

export default function SiteSettingsPage() {
  return (
    <PermissionGuard
      permissions={[
        PERMISSIONS.READ_SITE_SETTINGS,
        PERMISSIONS.UPDATE_SITE_SETTINGS,
        PERMISSIONS.READ_COMPANY_SETTINGS,
        PERMISSIONS.READ_ALL_VDS_TDS,
      ]}
    >
      <SiteSettingsForm />
    </PermissionGuard>
  );
}
