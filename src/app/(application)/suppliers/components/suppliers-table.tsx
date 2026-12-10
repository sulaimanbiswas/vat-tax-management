"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pagination } from "@/components/partial/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Check,
  Edit,
  EllipsisVertical,
  Search,
  Trash2,
  Truck,
  SearchX,
  X,
  Building2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/partial/confirm-dialog";
import { useRouter } from "nextjs-toploader/app";
import { PERMISSIONS } from "@/constants/permission";
import { usePermission } from "@/hooks/use-permission";
import Link from "next/link";
import {
  fetchSuppliers,
  softDeleteSupplier,
  updateSupplier,
} from "@/services/supplier.service";

type ActionType = "activate" | "deactivate" | "delete" | null;

const SuppliersTable = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const { hasPermission } = usePermission();
  const canManageSuppliers = hasPermission([
    PERMISSIONS.UPDATE_SUPPLIER,
    PERMISSIONS.SOFT_DELETE_SUPPLIER,
  ]);
  const columnCount = canManageSuppliers ? 6 : 5;
  const queryClient = useQueryClient();

  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    action: ActionType;
    supplierId: string | null;
  }>({
    isOpen: false,
    action: null,
    supplierId: null,
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["suppliers", page, limit, searchTerm],
    queryFn: () => fetchSuppliers({ page, limit, searchTerm }),
  });

  const suppliers = data?.data || [];
  const meta = data?.meta;

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return await updateSupplier(id, payload);
    },
    onSuccess: () => {
      toast.success("Supplier updated successfully");
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
    onError: (error: any) => {
      toast.error("Failed to update supplier", {
        description: error.response?.data?.message,
      });
    },
  });

  const softDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await softDeleteSupplier(id);
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Supplier deleted successfully", {
        description:
          "The supplier has been deleted and will no longer be accessible.",
      });
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
    },
    onError: (error: any) => {
      toast.error("Failed to delete supplier", {
        description: error.response?.data?.message,
      });
    },
  });

  const closeDialog = () =>
    setDialogConfig({ isOpen: false, action: null, supplierId: null });

  const handleActionConfirm = () => {
    const { action, supplierId } = dialogConfig;
    if (!action || !supplierId) return;

    switch (action) {
      case "activate":
        updateMutation.mutate({
          id: supplierId,
          payload: { status: "active" },
        });
        break;
      case "deactivate":
        updateMutation.mutate({
          id: supplierId,
          payload: { status: "inactive" },
        });
        break;
      case "delete":
        softDeleteMutation.mutate(supplierId);
        break;
      default:
        break;
    }
  };

  const getDialogContent = () => {
    const { action } = dialogConfig;
    switch (action) {
      case "activate":
        return {
          title: "Activate Supplier",
          description: "Are you sure you want to activate this supplier?",
          confirmText: "Activate",
          icon: <Check className="size-8" />,
          variant: "default",
        };
      case "deactivate":
        return {
          title: "Deactivate Supplier",
          description: "Are you sure you want to deactivate this supplier?",
          confirmText: "Deactivate",
          icon: <X className="size-8" />,
          variant: "destructive",
        };
      case "delete":
        return {
          title: "Delete Supplier",
          description: "Are you sure you want to delete this supplier?",
          confirmText: "Delete",
          icon: <Trash2 className="size-8" />,
          variant: "destructive",
        };
      default:
        return {};
    }
  };

  const dialogContent = getDialogContent();

  const renderSkeletons = () => {
    return Array.from({ length: 5 }).map((_, index) => (
      <TableRow key={`skeleton-${index}`} className="hover:bg-transparent">
        <TableCell>
          <Skeleton className="h-4 w-6" />
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 shrink-0 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-37.5" />
              <Skeleton className="h-3 w-25" />
            </div>
          </div>
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-30" />
        </TableCell>
        <TableCell className="text-center">
          <Skeleton className="mx-auto h-6 w-16 rounded-full" />
        </TableCell>
        <TableCell className="text-center">
          <Skeleton className="mx-auto h-6 w-16 rounded-full" />
        </TableCell>
        {canManageSuppliers && (
          <TableCell className="text-right">
            <Skeleton className="ml-auto h-8 w-8 rounded-md" />
          </TableCell>
        )}
      </TableRow>
    ));
  };

  return (
    <>
      <Card className="w-full max-w-full overflow-hidden pt-0 shadow-md">
        <CardHeader className="bg-primary/5 flex items-start justify-between gap-4 border-b p-4 md:items-center">
          <div className="text-muted-foreground flex items-center gap-2 text-sm">
            <p>Show</p>
            <Select
              value={limit.toString()}
              onValueChange={(val) => {
                setLimit(Number(val));
                setPage(1);
              }}
            >
              <SelectTrigger className="bg-background h-8 w-17.5">
                <SelectValue placeholder="10" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <p>entries</p>
          </div>

          <InputGroup className="bg-background has-[[data-slot=input-group-control]:focus-visible]:border-primary h-9 w-3xs has-[[data-slot=input-group-control]:focus-visible]:border-2 has-[[data-slot=input-group-control]:focus-visible]:ring-0 md:max-w-xs">
            <InputGroupInput
              placeholder="Search suppliers..."
              className="text-sm"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
            />
            <InputGroupAddon className="text-muted-foreground border-l-0 bg-transparent">
              <Search className="size-4" />
            </InputGroupAddon>
          </InputGroup>
        </CardHeader>

        <CardContent className="p-0">
          <ScrollArea className="w-full max-w-full overflow-x-auto">
            <Table className="w-full whitespace-pre-line">
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="w-16 font-semibold">SL</TableHead>
                  <TableHead className="pl-15 font-semibold">
                    Company Name
                  </TableHead>
                  <TableHead className="font-semibold">Phone</TableHead>
                  <TableHead className="text-center font-semibold">
                    Status
                  </TableHead>
                  <TableHead className="text-center font-semibold">
                    PSR Submit
                  </TableHead>
                  {canManageSuppliers && (
                    <TableHead className="text-right font-semibold">
                      Action
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  renderSkeletons()
                ) : isError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={columnCount}>
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia
                            variant="icon"
                            className="bg-destructive/10 text-destructive"
                          >
                            <AlertCircle />
                          </EmptyMedia>
                          <EmptyTitle>Failed to load suppliers</EmptyTitle>
                          <EmptyDescription>
                            Something went wrong while connecting to the server.
                            Please check your network.
                          </EmptyDescription>
                        </EmptyHeader>
                        <EmptyContent>
                          <Button variant="outline" onClick={() => refetch()}>
                            Try Again
                          </Button>
                        </EmptyContent>
                      </Empty>
                    </TableCell>
                  </TableRow>
                ) : suppliers && suppliers.length > 0 ? (
                  suppliers.map((supplier, index) => (
                    <TableRow
                      key={index}
                      className="hover:bg-muted/30 group even:bg-muted/10 transition-colors odd:bg-transparent"
                    >
                      <TableCell className="text-muted-foreground">
                        {((page - 1) * limit + index + 1)
                          .toString()
                          .padStart(2, "0")}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="bg-primary/10 text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
                            <Building2 className="size-5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-foreground font-medium">
                              {supplier.companyName}
                            </span>
                            <span className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs capitalize">
                              {supplier.supplierCategory}{" "}
                              {supplier.supplierType}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{supplier.primaryPhone}</span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            supplier.status === "active"
                              ? "default"
                              : "destructive"
                          }
                          className={cn(
                            "font-normal capitalize",
                            supplier.status === "active"
                              ? "border-emerald-600 bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25"
                              : "",
                          )}
                        >
                          {supplier.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center whitespace-nowrap">
                        <Badge
                          variant={
                            supplier.psrSubmitted ? "default" : "secondary"
                          }
                        >
                          {supplier.psrSubmitted ? "Yes" : "No"}
                        </Badge>
                        {supplier.psrSubmitted && supplier.psrFinancialYear && (
                          <div className="text-muted-foreground mt-1 text-xs tabular-nums">
                            {supplier.psrFinancialYear}
                          </div>
                        )}
                      </TableCell>
                      {canManageSuppliers && (
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="icon-sm" variant="outline">
                                <EllipsisVertical className="size-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              className="bg-background min-w-56"
                              align="end"
                            >
                              <DropdownMenuGroup>
                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                {hasPermission([
                                  PERMISSIONS.UPDATE_SUPPLIER,
                                ]) && (
                                  <>
                                    <DropdownMenuItem
                                      className="cursor-pointer"
                                      onClick={() =>
                                        router.push(
                                          `/suppliers/edit/${(supplier as any)._id}`,
                                        )
                                      }
                                    >
                                      <Edit className="size-4" /> Edit Supplier
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      className="cursor-pointer"
                                      onClick={() =>
                                        setDialogConfig({
                                          isOpen: true,
                                          action:
                                            supplier?.status === "active"
                                              ? "deactivate"
                                              : "activate",
                                          supplierId: (supplier as any)._id,
                                        })
                                      }
                                    >
                                      {supplier?.status === "active" ? (
                                        <>
                                          <X className="size-4" /> Deactivate
                                        </>
                                      ) : (
                                        <>
                                          <Check className="size-4" /> Activate
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                  </>
                                )}
                              </DropdownMenuGroup>
                              {hasPermission([
                                PERMISSIONS.SOFT_DELETE_SUPPLIER,
                              ]) && (
                                <>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuGroup>
                                    <DropdownMenuItem
                                      className="cursor-pointer"
                                      variant="destructive"
                                      onClick={() =>
                                        setDialogConfig({
                                          isOpen: true,
                                          action: "delete",
                                          supplierId: (supplier as any)._id,
                                        })
                                      }
                                    >
                                      <Trash2 className="size-4" /> Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuGroup>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={columnCount} className="h-96">
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia variant="icon">
                            <SearchX className="text-muted-foreground" />
                          </EmptyMedia>
                          <EmptyTitle>No Suppliers Found</EmptyTitle>
                          <EmptyDescription>
                            {searchTerm
                              ? `We couldn't find any suppliers matching "${searchTerm}".`
                              : "You haven't added any suppliers yet."}
                          </EmptyDescription>
                        </EmptyHeader>
                        {!searchTerm &&
                          hasPermission([PERMISSIONS.CREATE_SUPPLIER]) && (
                            <EmptyContent>
                              <Link href="/suppliers/create">
                                <Button>
                                  <Truck className="mr-2" /> Add Supplier
                                </Button>
                              </Link>
                            </EmptyContent>
                          )}
                      </Empty>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            <ScrollBar orientation="horizontal" className="bg-transparent" />
          </ScrollArea>
        </CardContent>

        {!isLoading && !isError && meta && meta.total > 0 && (
          <CardFooter className="bg-muted/10 flex flex-col items-center justify-between gap-4 border-t p-4 md:flex-row">
            <div className="text-muted-foreground w-full text-center text-xs whitespace-nowrap md:w-auto md:text-left">
              Showing{" "}
              <span className="text-foreground">{(page - 1) * limit + 1}</span>{" "}
              to{" "}
              <span className="text-foreground">
                {Math.min(page * limit, meta.total)}
              </span>{" "}
              of <span className="text-foreground">{meta.total}</span> entries
            </div>
            <div className="flex w-full items-center justify-center pb-1 md:w-auto md:pb-0">
              <Pagination
                currentPage={page}
                totalPages={Math.ceil(meta.total / limit)}
                onPageChange={(newPage) => setPage(newPage)}
              />
            </div>
          </CardFooter>
        )}
      </Card>

      <ConfirmDialog
        isOpen={dialogConfig.isOpen}
        onClose={closeDialog}
        onConfirm={handleActionConfirm}
        title={dialogContent.title}
        description={dialogContent.description}
        icon={dialogContent.icon}
        confirmText={dialogContent.confirmText}
        variant={dialogContent.variant as "default" | "destructive"}
      />
    </>
  );
};

export default SuppliersTable;
