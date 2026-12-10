import PermissionGuard from "@/components/guard/permission-guard";
import Protect from "@/components/guard/protect";
import { Breadcrumb } from "@/components/partial/breadcrumb";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/constants/permission";
import { Home, Plus, Truck } from "lucide-react";
import Link from "next/link";
import SuppliersTable from "./components/suppliers-table";
import ResetOutdatedPsrButton from "./components/reset-outdated-psr-button";

const Page = () => {
  return (
    <PermissionGuard
      permissions={[
        PERMISSIONS.READ_ALL_SUPPLIER,
        PERMISSIONS.READ_OWN_SUPPLIER,
      ]}
    >
      <div className="grid w-full max-w-full grid-cols-1 gap-6">
        <div className="flex w-full flex-col gap-4">
          <Breadcrumb
            items={[
              {
                label: "Home ",
                icon: <Home className="size-4" />,
                href: "/dashboard",
              },
              { label: "Suppliers", icon: <Truck className="size-4" /> },
            ]}
            itemsToDisplay={4}
          />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
                Suppliers
              </h2>
              <p className="text-muted-foreground text-sm">
                Manage suppliers, vendors, and their information here.
              </p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
              <ResetOutdatedPsrButton />
              <Protect permissions={[PERMISSIONS.CREATE_SUPPLIER]}>
                <Link href="/suppliers/create">
                  <Button
                    variant="default"
                    size="sm"
                    className="w-full shadow-sm sm:w-auto"
                  >
                    <Plus className="h-4 w-4" /> Add Supplier
                  </Button>
                </Link>
              </Protect>
            </div>
          </div>
        </div>
        <SuppliersTable />
      </div>
    </PermissionGuard>
  );
};

export default Page;
