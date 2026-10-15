import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import Challans from "./challans";

export default function Page() {
  return (
    <PermissionGuard
      permissions={[PERMISSIONS.READ_ALL_VDS_TDS, PERMISSIONS.READ_OWN_VDS_TDS]}
    >
      <Challans />
    </PermissionGuard>
  );
}
