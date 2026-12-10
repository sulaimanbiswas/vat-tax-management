"use client";

import { Button } from "@/components/ui/button";
import { PERMISSIONS } from "@/constants/permission";
import { usePermission } from "@/hooks/use-permission";
import { resetOutdatedSupplierPsr } from "@/services/supplier.service";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Loader, RotateCcw } from "lucide-react";
import { toast } from "sonner";

export default function ResetOutdatedPsrButton() {
  const { hasPermission } = usePermission();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: resetOutdatedSupplierPsr,
    onSuccess: async ({ data: { financialYear, updatedCount } }) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
        queryClient.invalidateQueries({ queryKey: ["supplier"] }),
      ]);
      toast.success(
        updatedCount === 0
          ? "No outdated supplier PSR to reset."
          : `${updatedCount} supplier PSR record(s) set to No.`,
        { description: `Current financial year is ${financialYear}.` },
      );
    },
    onError: (error) => {
      toast.error("Failed to reset supplier PSR", {
        description: isAxiosError(error)
          ? error.response?.data?.message
          : undefined,
      });
    },
  });

  if (
    !hasPermission([PERMISSIONS.UPDATE_SUPPLIER]) ||
    !hasPermission([PERMISSIONS.READ_ALL_SUPPLIER])
  ) {
    return null;
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="w-full sm:w-auto"
      disabled={mutation.isPending}
      onClick={() => mutation.mutate()}
      title="Set PSR Submit to No for all suppliers with PSR outside the current financial year"
    >
      {mutation.isPending ? <Loader className="animate-spin" /> : <RotateCcw />}
      {mutation.isPending ? "Resetting PSR…" : "Reset Outdated PSR"}
    </Button>
  );
}
