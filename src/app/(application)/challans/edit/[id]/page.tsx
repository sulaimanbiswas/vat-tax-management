import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import { EditChallanForm } from "../../challan-form";

export const metadata = { title: "Edit challan" };

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <PermissionGuard
      permissions={[PERMISSIONS.READ_ALL_VDS_TDS, PERMISSIONS.READ_OWN_VDS_TDS]}
    >
      <PermissionGuard permissions={[PERMISSIONS.UPDATE_CHALLAN]}>
        <EditChallanForm id={id} />
      </PermissionGuard>
    </PermissionGuard>
  );
}
