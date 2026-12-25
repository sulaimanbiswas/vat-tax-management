import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import GeneratedDocumentsTable from "./components/generated-documents-table";

export default async function TaxDocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ batchId?: string | string[] }>;
}) {
  const { batchId } = await searchParams;
  return (
    <PermissionGuard
      permissions={[
        PERMISSIONS.READ_ALL_TAX_DOCUMENT,
        PERMISSIONS.READ_OWN_TAX_DOCUMENT,
      ]}
    >
      <GeneratedDocumentsTable
        key={typeof batchId === "string" ? batchId : "all"}
        batchId={typeof batchId === "string" ? batchId : undefined}
      />
    </PermissionGuard>
  );
}
