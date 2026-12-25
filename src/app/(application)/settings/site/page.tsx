import { Metadata } from "next";
import PermissionGuard from "@/components/guard/permission-guard";
import { settingsPermissions } from "@/constants/settings-permissions";
import SiteSettingsForm from "./components/site-settings-form";

export const metadata: Metadata = {
  title: "Site Settings",
  description: "Manage site branding, appearance, localization and metadata.",
};

export default function SiteSettingsPage() {
  return (
    <PermissionGuard permissions={settingsPermissions.site.view}>
      <SiteSettingsForm />
    </PermissionGuard>
  );
}
