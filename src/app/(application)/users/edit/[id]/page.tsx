import { Breadcrumb } from "@/components/partial/breadcrumb";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Home, Edit, User } from "lucide-react";
import PermissionGuard from "@/components/guard/permission-guard";
import { PERMISSIONS } from "@/constants/permission";
import UsersEditForm from "../../components/users-edit-form";

export const metadata = {
    title: "Edit User",
    description: "Fill in the details to edit the user.",
};

const Page = async ({ params }: { params: Promise<{ id: string }> }) => {
    const resolvedParams = await params;
    const userId = resolvedParams.id;

    return (
        <PermissionGuard permissions={[PERMISSIONS.UPDATE_USER]}>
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
                                label: "Users",
                                icon: <User className="size-4" />,
                                href: "/users",
                            },
                            { label: "Edit", icon: <Edit className="size-4" /> },
                        ]}
                        itemsToDisplay={4}
                        className="mt-6"
                    />
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"></div>
                </div>

                <Card className="w-full max-w-full overflow-hidden shadow-md pt-0">
                    <CardHeader className="border-b p-4  bg-primary/5">
                        <div className="text-xl font-semibold tracking-tight md:text-2xl">
                            User
                        </div>
                        <p className="text-muted-foreground">
                            Fill in the details to edit the user.
                        </p>
                    </CardHeader>
                    <CardContent>
                        <UsersEditForm userId={userId} />
                    </CardContent>
                </Card>
            </div>
        </PermissionGuard>
    );
};

export default Page;
