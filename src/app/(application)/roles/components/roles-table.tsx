"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchRoles,
  softDeleteRole,
  updateRole,
} from "@/services/role.service";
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
  SearchX,
  X,
  StarIcon,
  ShieldCog,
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

const RolesTable = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const { hasPermission } = usePermission();

  const queryClient = useQueryClient();

  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    action: ActionType;
    roleId: string | null;
  }>({
    isOpen: false,
    action: null,
    roleId: null,
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["roles", page, limit, searchTerm],
    queryFn: () => fetchRoles({ page, limit, searchTerm }),
  });

  const roles = data?.data || [];
  const meta = data?.meta;

  const updateMutation = useMutation({
    mutationFn: async ({ id, payload }: { id: string; payload: any }) => {
      return await updateRole(id, payload);
    },
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    onError: (error: any) => {
      toast.error("Failed to update role", {
        description: error.response?.data?.message,
      });
    },
  });

  const softDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await softDeleteRole(id);
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Role deleted successfully", {
        description:
          "This role has been deleted and will no longer be accessible.",
      });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
    onError: (error: any) => {
      toast.error("Failed to delete role", {
        description: error.response?.data?.message,
      });
    },
  });

  const closeDialog = () =>
    setDialogConfig({ isOpen: false, action: null, roleId: null });

  const handleActionConfirm = () => {
    const { action, roleId } = dialogConfig;
    if (!action || !roleId) return;

    switch (action) {
      case "activate":
        updateMutation.mutate({ id: roleId, payload: { status: "active" } });
        break;
      case "deactivate":
        updateMutation.mutate({ id: roleId, payload: { status: "inactive" } });
        break;
      case "delete":
        softDeleteMutation.mutate(roleId);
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
          title: "Activate Role",
          description: "Are you sure you want to activate this role?",
          confirmText: "Activate",
          icon: <Check className="size-8" />,
          variant: "default",
        };
      case "deactivate":
        return {
          title: "Deactivate Role",
          description: "Are you sure you want to deactivate this role?",
          confirmText: "Deactivate",
          icon: <X className="size-8" />,
          variant: "destructive",
        };
      case "delete":
        return {
          title: "Delete Role",
          description: "Are you sure you want to delete this role?",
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
              placeholder="Search roles..."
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
                  <TableHead className="font-semibold">Name</TableHead>
                  <TableHead className="font-semibold">Level</TableHead>
                  <TableHead className="font-semibold">Permissions</TableHead>
                  <TableHead className="text-center font-semibold">
                    Status
                  </TableHead>
                  {hasPermission([
                    PERMISSIONS.UPDATE_ROLE,
                    PERMISSIONS.SOFT_DELETE_ROLE,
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
                          <EmptyTitle>Failed to load roles</EmptyTitle>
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
                ) : roles && roles.length > 0 ? (
                  roles.map((role, index) => (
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
                        <span className="flex items-center gap-1 text-sm">
                          {role.name}{" "}
                          {role?.isDefault && (
                            <StarIcon className="size-3 text-yellow-500" />
                          )}{" "}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">{role.level}</span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm">
                          {role.permissions?.length}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            role.status === "active" ? "default" : "destructive"
                          }
                          className={cn(
                            "font-normal capitalize",
                            role.status === "active"
                              ? "border-emerald-600 bg-emerald-500/15 text-emerald-600 hover:bg-emerald-500/25"
                              : "",
                          )}
                        >
                          {role.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {(role.permissions ?? []).every((permission) =>
                          hasPermission([permission]),
                        ) &&
                          (hasPermission([PERMISSIONS.UPDATE_ROLE]) ||
                            (!role.isDefault &&
                              hasPermission([
                                PERMISSIONS.SOFT_DELETE_ROLE,
                              ]))) && (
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
                                  {hasPermission([PERMISSIONS.UPDATE_ROLE]) && (
                                    <DropdownMenuItem
                                      className="cursor-pointer"
                                      onClick={() =>
                                        router.push(
                                          `/roles/edit/${(role as any)._id}`,
                                        )
                                      }
                                    >
                                      <Edit className="size-4" />
                                      Edit Role
                                    </DropdownMenuItem>
                                  )}
                                  {hasPermission([PERMISSIONS.UPDATE_ROLE]) && (
                                    <DropdownMenuItem
                                      className="cursor-pointer"
                                      onClick={() =>
                                        setDialogConfig({
                                          isOpen: true,
                                          action:
                                            role?.status === "active"
                                              ? "deactivate"
                                              : "activate",
                                          roleId: (role as any)._id,
                                        })
                                      }
                                    >
                                      {role?.status === "active" ? (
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
                                {!role.isDefault &&
                                  hasPermission([
                                    PERMISSIONS.SOFT_DELETE_ROLE,
                                  ]) && (
                                    <>
                                      <DropdownMenuSeparator />
                                      <DropdownMenuGroup>
                                        {hasPermission([
                                          PERMISSIONS.SOFT_DELETE_ROLE,
                                        ]) && (
                                          <DropdownMenuItem
                                            className="cursor-pointer"
                                            variant="destructive"
                                            onClick={() =>
                                              setDialogConfig({
                                                isOpen: true,
                                                action: "delete",
                                                roleId: (role as any)._id,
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
                            <SearchX className="text-muted-foreground" />
                          </EmptyMedia>
                          <EmptyTitle>No Roles Found</EmptyTitle>
                          <EmptyDescription>
                            {searchTerm
                              ? `We couldn't find any roles matching "${searchTerm}".`
                              : "You haven't added any roles yet."}
                          </EmptyDescription>
                        </EmptyHeader>
                        {!searchTerm &&
                          hasPermission([PERMISSIONS.CREATE_ROLE]) && (
                            <EmptyContent>
                              <Button>
                                <ShieldCog />
                                Create Role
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

export default RolesTable;
