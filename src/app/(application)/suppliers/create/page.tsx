import { Breadcrumb } from "@/components/partial/breadcrumb";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Building2, Home, Plus } from "lucide-react";
import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import SuppliersCreateForm from "../components/suppliers-create-form";

export const metadata = {
  title: "Create Supplier",
  description: "Fill in the details to create a new supplier or vendor.",
};

const Page = () => {
  return (
    <PermissionGuard permissions={[PERMISSIONS.CREATE_SUPPLIER]}>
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
                label: "Suppliers",
                icon: <Building2 className="size-4" />,
                href: "/suppliers",
              },
              { label: "Create", icon: <Plus className="size-4" /> },
            ]}
            itemsToDisplay={4}
            className="mt-6"
          />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"></div>
        </div>

        <Card className="w-full max-w-full overflow-hidden shadow-md pt-0">
          <CardHeader className="border-b p-4 bg-primary/5">
            <div className="text-xl font-semibold tracking-tight md:text-2xl">
              Add New Supplier
            </div>
            <p className="text-muted-foreground">
              Fill in the details below to onboard a new supplier or vendor to
              the system.
            </p>
          </CardHeader>
          <CardContent>
            <SuppliersCreateForm />
          </CardContent>
        </Card>
      </div>
    </PermissionGuard>
  );
};

export default Page;
