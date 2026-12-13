import PermissionGuard from "@/components/guard/permission-guard";
import { settingsPermissions } from "@/constants/settings-permissions";
import SupplierPsrSettings from "../components/supplier-psr-settings";

export const metadata = { title: "Supplier PSR Settings" };

export default function Page() {
  const [readAll, update] = settingsPermissions.supplierPsr;
  return (
    <PermissionGuard permissions={[readAll]}>
      <PermissionGuard permissions={[update]}>
        <SupplierPsrSettings />
      </PermissionGuard>
    </PermissionGuard>
  );
}
