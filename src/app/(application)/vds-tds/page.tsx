import PermissionGuard from "@/components/guard/permission-guard";
import Protect from "@/components/guard/protect";
import { Breadcrumb } from "@/components/partial/breadcrumb";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/constants/permission";
import { Home, Plus, Truck } from "lucide-react";
import Link from "next/link";
import VdsTdsTable from "./components/vds-tds-table";

const Page = async ({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) => {
  const params = await searchParams;
  const initialFilters = Object.fromEntries(
    Object.entries(params).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );
  return (
    <PermissionGuard
      permissions={[PERMISSIONS.READ_ALL_VDS_TDS, PERMISSIONS.READ_OWN_VDS_TDS]}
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
              {
                label: "VDS TDS Assessment",
                icon: <Truck className="size-4" />,
              },
            ]}
            itemsToDisplay={4}
          />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
                VDS TDS Assessment
              </h2>
              <p className="text-muted-foreground text-sm">
                Manage VDS TDS assessments and their information here.
              </p>
            </div>
            <Protect permissions={[PERMISSIONS.CREATE_VDS_TDS]}>
              <Link href="/vds-tds/create">
                <Button
                  variant="default"
                  size="sm"
                  className="w-full shadow-sm sm:w-auto"
                >
                  <Plus className="h-4 w-4" /> Add VDS/TDS
                </Button>
              </Link>
            </Protect>
          </div>
        </div>
        <VdsTdsTable initialFilters={initialFilters} />
      </div>
    </PermissionGuard>
  );
};

export default Page;
