import { Breadcrumb } from "@/components/partial/breadcrumb";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Home, Edit, User } from "lucide-react";
import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import VdsTdsEditForm from "../../components/vds-tds-edit-form";

export const metadata = {
  title: "Edit VDS/TDS",
  description: "Fill in the details to edit the VDS/TDS.",
};

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
  const resolvedParams = await params;
  const vdsTdsId = resolvedParams.id;

  return (
    <PermissionGuard permissions={[PERMISSIONS.UPDATE_VDS_TDS]}>
      <div className="grid w-full max-w-full grid-cols-1 gap-2">
        <div className="flex w-full flex-col gap-4">
          <Breadcrumb
            items={[
              {
                label: "Home ",
                icon: <Home className="size-4" />,
                href: "/dashboard",
              },
              {
                label: "VdsTds",
                icon: <User className="size-4" />,
                href: "/users",
              },
              { label: "Edit", icon: <Edit className="size-4" /> },
            ]}
            itemsToDisplay={4}
          />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"></div>
        </div>

        <Card className="w-full max-w-full overflow-hidden pt-0 shadow-md">
          <CardHeader className="bg-primary/5 border-b p-4">
            <div className="text-xl font-semibold tracking-tight md:text-2xl">
              VDS/TDS
            </div>
            <p className="text-muted-foreground">
              Fill in the details to edit the VDS/TDS.
            </p>
          </CardHeader>
          <CardContent>
            <VdsTdsEditForm vdsTdsId={vdsTdsId} />
          </CardContent>
        </Card>
      </div>
    </PermissionGuard>
  );
};

export default Page;
