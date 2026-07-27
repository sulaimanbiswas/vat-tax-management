import PermissionGuard from "@/components/guard/permission-guard";
import Protect from "@/components/guard/protect";
import { Breadcrumb } from "@/components/partial/breadcrumb";
import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/constants/permission";
import { Home, Plus, User } from "lucide-react";
import Link from "next/link";
import PatientsTable from "./components/patients-table";

const Users = () => {
    return (
        <PermissionGuard permissions={[PERMISSIONS.READ_ALL_PATIENT, PERMISSIONS.READ_OWN_PATIENT]}>
            <div className="grid w-full max-w-full grid-cols-1 gap-6">
                <div className="flex w-full flex-col gap-4">
                    <Breadcrumb
                        items={[
                            {
                                label: "Home ",
                                icon: <Home className="size-4" />,
                                href: "/dashboard",
                            },
                            { label: "Patients", icon: <User className="size-4" /> },
                        ]}
                        itemsToDisplay={4}
                        className="mt-6"
                    />
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex flex-col gap-1">
                            <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
                                Patients
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Manage patients and their information here.
                            </p>
                        </div>
                        <Protect permissions={[PERMISSIONS.CREATE_PATIENT]}>
                            <Link href="/patients/create">
                                <Button
                                    variant="default"
                                    size="sm"
                                    className="w-full shadow-sm sm:w-auto"
                                >
                                    <Plus className="h-4 w-4" /> Add User
                                </Button>
                            </Link>
                        </Protect>
                    </div>
                </div>
                <PatientsTable />
            </div>
        </PermissionGuard>
    );
};

export default Users;