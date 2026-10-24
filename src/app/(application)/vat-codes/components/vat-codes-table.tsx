"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchVatCodes,
  softDeleteVatCode,
  updateVatCode,
} from "@/services/vat-code.service";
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
  UserPlus,
  UserX,
  X,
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

type ActionType = "activate" | "deactivate" | "delete" | null;

const VatCodesTable = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const { hasPermission } = usePermission();

  const queryClient = useQueryClient();

  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    action: ActionType;
    vatCodeId: string | null;
  }>({
    isOpen: false,
    action: null,
    vatCodeId: null,
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["vat-codes", page, limit, searchTerm],
    queryFn: () => fetchVatCodes({ page, limit, searchTerm }),
  });

  const vatCodes = data?.data || [];
  const meta = data?.meta;

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return await updateVatCode(id, payload);
    },
    onSuccess: () => {
      toast.success("User updated successfully");
      queryClient.invalidateQueries({ queryKey: ["vatCodes"] });
    },
    onError: (error: any) => {
      toast.error("Failed to update vatCode", {
        description: error.response?.data?.message,
      });
    },
  });

  const softDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await softDeleteVatCode(id);
    },
    onSuccess: (data) => {
      toast.success(data?.message || "User deleted successfully", {
        description:
          "The vatCode has been deleted and will no longer be accessible.",
      });
      queryClient.invalidateQueries({ queryKey: ["vatCodes"] });
    },
    onError: (error: any) => {
      toast.error("Failed to delete vatCode", {
        description: error.response?.data?.message,
      });
    },
  });

  const closeDialog = () =>
    setDialogConfig({ isOpen: false, action: null, vatCodeId: null });

  const handleActionConfirm = () => {
    const { action, vatCodeId } = dialogConfig;
    if (!action || !vatCodeId) return;

    switch (action) {
      case "activate":
        updateMutation.mutate({ id: vatCodeId, payload: { status: "active" } });
        break;
      case "deactivate":
        updateMutation.mutate({
          id: vatCodeId,
          payload: { status: "inactive" },
        });
        break;
      case "delete":
        softDeleteMutation.mutate(vatCodeId);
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
          title: "Activate User",
          description: "Are you sure you want to activate this vat code?",
          confirmText: "Activate",
          icon: <Check className="size-8" />,
          variant: "default",
        };
      case "deactivate":
        return {
          title: "Deactivate User",
          description: "Are you sure you want to deactivate this vat code?",
          confirmText: "Deactivate",
          icon: <X className="size-8" />,
          variant: "destructive",
        };
      case "delete":
        return {
          title: "Delete User",
          description: "Are you sure you want to delete this vat code?",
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
        <TableCell>
          <Skeleton className="h-4 w-45" />
        </TableCell>
        <TableCell className="text-center">
          <Skeleton className="mx-auto h-6 w-12 rounded-full" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-20" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-20" />
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-20" />
        </TableCell>
        <TableCell className="text-center">
          <Skeleton className="mx-auto h-6 w-16 rounded-full" />
        </TableCell>
        <TableCell className="text-right">
          <Skeleton className="h-8 w-8 rounded-md" />
        </TableCell>
      </TableRow>
    ));
  };

  return (
    <>
      <Card className="w-full max-w-full overflow-hidden shadow-md pt-0">
        <CardHeader className="flex items-start justify-between gap-4 border-b p-4 md:items-center bg-primary/5">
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
              placeholder="Search vatCodes..."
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
                  <TableHead className="font-semibold">Service Code</TableHead>
                  <TableHead className="font-semibold">Service Name</TableHead>
                  <TableHead className="font-semibold">Section</TableHead>
                  <TableHead className="font-semibold max-w-62.5">
                    Description
                  </TableHead>
                  <TableHead className="font-semibold">VDS Rate</TableHead>
                  <TableHead className="font-semibold">TDS Rate</TableHead>
                  <TableHead className="text-center font-semibold">
                    Status
                  </TableHead>
                  {hasPermission([
                    PERMISSIONS.UPDATE_VAT_CODE,
                    PERMISSIONS.SOFT_DELETE_VAT_CODE,
                  ]) && (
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
                    <TableCell colSpan={9}>
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia
                            variant="icon"
                            className="bg-destructive/10 text-destructive"
                          >
                            <AlertCircle />
                          </EmptyMedia>
                          <EmptyTitle>Failed to load vatCodes</EmptyTitle>
                          <EmptyDescription>
                            Something went wrong while connecting to the server.
                            Please check your network and try again.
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
                ) : vatCodes && vatCodes.length > 0 ? (
                  vatCodes.map((vatCode, index) => (
                    <TableRow
                      key={index}
                      className="hover:bg-muted/30 group even:bg-muted/10 transition-colors odd:bg-transparent"
                    >
                      <TableCell className="text-muted-foreground">
                        {((page - 1) * limit + index + 1)
                          .toString()
                          .padStart(2, "0")}
                      </TableCell>
                      <TableCell>{vatCode.serviceCode}</TableCell>
                      <TableCell>{vatCode.serviceName}</TableCell>
                      <TableCell>{vatCode.section || "—"}</TableCell>
                      <TableCell className="max-w-62.5 overflow-hidden text-ellipsis whitespace-nowrap">
                        {vatCode.description ? vatCode.description : "-"}
                      </TableCell>
                      <TableCell>{vatCode.vatRate}%</TableCell>
                      <TableCell>{vatCode.sdRate}%</TableCell>

                      <TableCell className="text-center">
                        <Badge
                          variant={
                            vatCode.status === "active"
                              ? "default"
                              : "destructive"
                          }
                          className={cn(
                            "font-normal capitalize",
                            vatCode.status === "active"
                              ? "border-emerald-600 bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25"
                              : "",
                          )}
                        >
                          {vatCode.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {hasPermission([
                          PERMISSIONS.UPDATE_VAT_CODE,
                          PERMISSIONS.SOFT_DELETE_VAT_CODE,
                        ]) && (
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
                                    PERMISSIONS.UPDATE_VAT_CODE,
                                  ]) && (
                                      <DropdownMenuItem
                                        className="cursor-pointer"
                                        onClick={() =>
                                          router.push(
                                            `/vat-codes/edit/${(vatCode as any)._id}`,
                                          )
                                        }
                                      >
                                        <Edit className="size-4" />
                                        Edit User
                                      </DropdownMenuItem>
                                    )}
                                  {hasPermission([
                                    PERMISSIONS.UPDATE_VAT_CODE,
                                  ]) && (
                                      <DropdownMenuItem
                                        className="cursor-pointer"
                                        onClick={() =>
                                          setDialogConfig({
                                            isOpen: true,
                                            action:
                                              vatCode?.status === "active"
                                                ? "deactivate"
                                                : "activate",
                                            vatCodeId: (vatCode as any)._id,
                                          })
                                        }
                                      >
                                        {vatCode?.status === "active" ? (
                                          <>
                                            <X className="size-4" />
                                            Deactivate
                                          </>
                                        ) : (
                                          <>
                                            <Check className="size-4" />
                                            Activate
                                          </>
                                        )}
                                      </DropdownMenuItem>
                                    )}
                                </DropdownMenuGroup>
                                {hasPermission([
                                  PERMISSIONS.SOFT_DELETE_VAT_CODE,
                                ]) && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuGroup>
                                        {hasPermission([
                                          PERMISSIONS.SOFT_DELETE_VAT_CODE,
                                        ]) && (
                                            <DropdownMenuItem
                                              className="cursor-pointer"
                                              variant="destructive"
                                              onClick={() =>
                                                setDialogConfig({
                                                  isOpen: true,
                                                  action: "delete",
                                                  vatCodeId: (vatCode as any)._id,
                                                })
                                              }
                                            >
                                              <>
                                                <Trash2 className="size-4" />
                                                Delete
                                              </>
                                            </DropdownMenuItem>
                                          )}
                                      </DropdownMenuGroup>
                                    </>
                                  )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={9} className="h-96">
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia variant="icon">
                            <UserX className="text-muted-foreground" />
                          </EmptyMedia>
                          <EmptyTitle>No Users Found</EmptyTitle>
                          <EmptyDescription>
                            {searchTerm
                              ? `We couldn't find any vatCodes matching "${searchTerm}".`
                              : "You haven't added any vatCodes yet."}
                          </EmptyDescription>
                        </EmptyHeader>
                        {!searchTerm &&
                          hasPermission([PERMISSIONS.CREATE_VAT_CODE]) && (
                            <EmptyContent>
                              <Button>
                                <UserPlus /> Create User
                              </Button>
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

export default VatCodesTable;
