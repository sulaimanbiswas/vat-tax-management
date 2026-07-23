"use client";

import { useRouter } from "nextjs-toploader/app";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/use-permission";

const PermissionGuard = ({
  children,
  permissions,
}: {
  children: React.ReactNode;
  permissions: string[];
}) => {
  const { hasPermission } = usePermission();
  const router = useRouter();

  if (!hasPermission(permissions)) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] w-full items-center justify-center">
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Lock className="size-8" />
            </EmptyMedia>
            <EmptyTitle>Access Denied</EmptyTitle>
            <EmptyDescription>
              You do not have permission to view this page. Please contact your
              administrator if you believe this is a mistake.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="default" onClick={() => router.push("/dashboard")}>
              Go back to Dashboard
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  return <>{children}</>;
};

export default PermissionGuard;
