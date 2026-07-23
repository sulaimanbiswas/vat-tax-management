import { Breadcrumb } from "@/components/partial/breadcrumb";
import { Activity, Home } from "lucide-react";
import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import ActivityLogsTable from "./components/activity-logs-table";

export const metadata = {
    title: "Activity Logs",
    description: "Manage your users and their information here.",
};

const Page = () => {
    return (
        <PermissionGuard permissions={[PERMISSIONS.READ_ALL_ACTIVITY_LOG, PERMISSIONS.READ_OWN_ACTIVITY_LOG]}>
            <div className="grid w-full max-w-full grid-cols-1 gap-6">
                <div className="flex w-full flex-col gap-4">
                    <Breadcrumb
                        items={[
                            {
                                label: "Home ",
                                icon: <Home className="size-4" />,
                                href: "/dashboard",
                            },
                            { label: "Activity Logs", icon: <Activity className="size-4" /> },
                        ]}
                        itemsToDisplay={4}
                        className="mt-6"
                    />
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div className="flex flex-col gap-1">
                            <h2 className="text-xl font-semibold tracking-tight md:text-2xl">
                                Activity Logs
                            </h2>
                            <p className="text-muted-foreground text-sm">
                                Manage activity logs and their information here.
                            </p>
                        </div>
                    </div>
                </div>
                <ActivityLogsTable />
            </div>
        </PermissionGuard>
    );
};

export default Page;
