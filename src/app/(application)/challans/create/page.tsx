import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import ChallanForm from "../challan-form";

export const metadata = { title: "Add challan" };

export default function Page() {
  return (
    <PermissionGuard
      permissions={[PERMISSIONS.READ_ALL_VDS_TDS, PERMISSIONS.READ_OWN_VDS_TDS]}
    >
      <PermissionGuard permissions={[PERMISSIONS.CREATE_VDS_TDS]}>
        <ChallanForm />
      </PermissionGuard>
    </PermissionGuard>
  );
}
