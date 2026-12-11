import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import GeneratedDocumentsTable from "./components/generated-documents-table";

export default function TaxDocumentsPage() {
  return (
    <PermissionGuard
      permissions={[
        PERMISSIONS.READ_ALL_TAX_DOCUMENT,
        PERMISSIONS.READ_OWN_TAX_DOCUMENT,
      ]}
    >
      <GeneratedDocumentsTable />
    </PermissionGuard>
  );
}
