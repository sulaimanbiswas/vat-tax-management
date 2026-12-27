"use client";

import { useSiteFormatting } from "@/hooks/use-site-formatting";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  downloadVdsTdsExcel,
  fetchVdsTds,
  softDeleteVdsTds,
} from "@/services/vds-tds.service";
import { Pagination } from "@/components/partial/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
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
  ClipboardCopy,
  Edit,
  EllipsisVertical,
  FileText,
  FileSpreadsheet,
  Plus,
  Printer,
  Receipt,
  Trash2,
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
import { format, isValid, parseISO } from "date-fns";
import VdsTdsFilter from "./vds-tds-filter";
import { DateRange } from "react-day-picker";
import {
  generateMushakBatch,
  generateTaxDocument,
} from "@/services/tax-document.service";

import { copyText, formatAssessmentSummary } from "./assessment-summary";

type ActionType = "delete" | null;

const VdsTdsTable = ({
  initialFilters = {},
}: {
  initialFilters?: Record<string, string>;
}) => {
  const { formatDate } = useSiteFormatting();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchInput, setSearchInput] = useState(
    initialFilters.searchTerm || "",
  );
  const [searchTerm, setSearchTerm] = useState(searchInput.trim());
  const searchPending = searchInput.trim() !== searchTerm;
  const router = useRouter();
  const [date, setDate] = useState<DateRange | undefined>(() => {
    const from = initialFilters.startFrom
      ? parseISO(initialFilters.startFrom)
      : undefined;
    const to = initialFilters.endTo ? parseISO(initialFilters.endTo) : from;
    return from && isValid(from)
      ? { from, to: to && isValid(to) ? to : from }
      : undefined;
  });
  const [supplierId, setSupplierId] = useState<string | null>(
    initialFilters.supplierId || null,
  );
  const [vatCodeId, setVatCodeId] = useState<string | null>(
    initialFilters.vatCodeId || null,
  );
  const [supplyType, setSupplyType] = useState<string | null>(
    initialFilters.supplyType || null,
  );
  const [status, setStatus] = useState<string | null>(
    initialFilters.status || null,
  );

  const { hasPermission } = usePermission();
  const queryClient = useQueryClient();
  const generatedDocumentTab = useRef<Window | null>(null);
  const batchAttempt = useRef<{ filters: string; batchId: string } | null>(
    null,
  );

  const canUpdateVdsTds = hasPermission([PERMISSIONS.UPDATE_VDS_TDS]);
  const canDeleteVdsTds = hasPermission([PERMISSIONS.SOFT_DELETE_VDS_TDS]);
  const canCreateVdsTds = hasPermission([PERMISSIONS.CREATE_VDS_TDS]);
  const canCreateTaxDocument = hasPermission([PERMISSIONS.CREATE_TAX_DOCUMENT]);
  const canReviewDocuments = hasPermission([
    PERMISSIONS.READ_ALL_TAX_DOCUMENT,
    PERMISSIONS.READ_OWN_TAX_DOCUMENT,
  ]);
  const tableColumnCount = 9;

  const hasActiveFilters = Boolean(
    date?.from || supplierId || vatCodeId || supplyType || status,
  );

  useEffect(() => {
    if (!searchPending) return;
    const timer = window.setTimeout(() => {
      setSearchTerm(searchInput.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput, searchPending]);

  const [dialogConfig, setDialogConfig] = useState<{
    isOpen: boolean;
    action: ActionType;
    recordId: string | null;
  }>({
    isOpen: false,
    action: null,
    recordId: null,
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      "vds-tds",
      page,
      limit,
      searchTerm,
      date,
      supplierId,
      vatCodeId,
      supplyType,
      status,
    ],
    queryFn: ({ signal }) =>
      fetchVdsTds(
        {
          page,
          limit,
          searchTerm,
          date,
          supplierId,
          vatCodeId,
          supplyType,
          status,
        },
        signal,
      ),
  });

  const vdsTdsList = data?.data || [];
  const meta = data?.meta;

  const softDeleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return await softDeleteVdsTds(id);
    },
    onSuccess: (data) => {
      toast.success(data?.message || "Assessment deleted successfully", {
        description:
          "The record has been deleted and will no longer be accessible.",
      });
      queryClient.invalidateQueries({ queryKey: ["vds-tds"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (error: unknown) => {
      const apiError = error as {
        response?: { data?: { message?: string } };
      };

      toast.error("Failed to delete record", {
        description:
          apiError.response?.data?.message ||
          "Something went wrong while deleting the record.",
      });
    },
  });

  const generateDocumentMutation = useMutation({
    mutationFn: generateTaxDocument,
    onSuccess: (response) => {
      toast.success(response.message || "Tax document generated successfully", {
        description: `${response.data.documentNumber} has been saved permanently.`,
      });
      queryClient.invalidateQueries({ queryKey: ["tax-documents"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });

      const shareUrl = `${response.data.documentType === "tds-certificate" ? "/share/tds-certificate" : "/share/mushak/6.6"}?id=${response.data._id}`;
      if (
        generatedDocumentTab.current &&
        !generatedDocumentTab.current.closed
      ) {
        generatedDocumentTab.current.opener = null;
        generatedDocumentTab.current.location.href = shareUrl;
      } else {
        window.open(shareUrl, "_blank", "noopener,noreferrer");
      }
      generatedDocumentTab.current = null;
    },
    onError: (error: any) => {
      generatedDocumentTab.current?.close();
      generatedDocumentTab.current = null;
      toast.error("Could not generate tax document", {
        description:
          error?.response?.data?.message ||
          "Please verify the selected filters and Company Settings.",
      });
    },
  });

  const closeDialog = () =>
    setDialogConfig({ isOpen: false, action: null, recordId: null });

  const handleActionConfirm = () => {
    const { action, recordId } = dialogConfig;
    if (!action || !recordId) return;

    if (action === "delete") {
      softDeleteMutation.mutate(recordId);
      closeDialog();
    }
  };

  const getDialogContent = () => {
    const { action } = dialogConfig;
    if (action === "delete") {
      return {
        title: "Delete Assessment",
        description: "Are you sure you want to delete this VDS/TDS record?",
        confirmText: "Delete",
        icon: <Trash2 className="size-8" />,
        variant: "destructive",
      };
    }
    return {};
  };

  const dialogContent = getDialogContent();

  const handleClearFilters = () => {
    setDate(undefined);
    setSupplierId(null);
    setVatCodeId(null);
    setSupplyType(null);
    setStatus(null);
    setSearchInput("");
    setSearchTerm("");
    setPage(1);
  };

  const handleDateChange = (value: DateRange | undefined) => {
    setDate(value);
    setPage(1);
  };

  const handleSupplierChange = (value: string | null) => {
    setSupplierId(value);
    setPage(1);
  };

  const handleVatCodeChange = (value: string | null) => {
    setVatCodeId(value);
    setPage(1);
  };

  const handleSupplyTypeChange = (value: string | null) => {
    setSupplyType(value);
    setPage(1);
  };

  const handleStatusChange = (value: string | null) => {
    setStatus(value);
    setPage(1);
  };

  const certificateFilters = {
    ...(supplierId ? { supplierId } : {}),
    ...(vatCodeId ? { vatCodeId } : {}),
    ...(supplyType ? { supplyType: supplyType as "goods" | "services" } : {}),
    ...(status
      ? { status: status as "draft" | "finalized" | "cancelled" }
      : {}),
    ...(searchTerm ? { searchTerm } : {}),
    ...(date?.from ? { startFrom: format(date.from, "yyyy-MM-dd") } : {}),
    ...(date?.from
      ? { endTo: format(date.to ?? date.from, "yyyy-MM-dd") }
      : {}),
  };

  const batchMutation = useMutation({
    mutationFn: generateMushakBatch,
    onSuccess: ({ batchId, count }) => {
      batchAttempt.current = null;
      void queryClient.invalidateQueries({ queryKey: ["tax-documents"] });
      toast.success(
        `${count} supplier certificate${count === 1 ? "" : "s"} issued`,
      );
      router.push(`/tax-documents?batchId=${batchId}`);
    },
    onError: (error: any) =>
      toast.error(
        error?.response?.data?.message ||
          "Could not issue supplier certificates.",
      ),
  });

  const issueSupplierBatch = () => {
    if (batchMutation.isPending) return;
    const filters = JSON.stringify(certificateFilters);
    if (batchAttempt.current?.filters !== filters) {
      batchAttempt.current = { filters, batchId: crypto.randomUUID() };
    }
    batchMutation.mutate({
      filters: certificateFilters,
      batchId: batchAttempt.current.batchId,
    });
  };

  const handleGenerateReport = (type: string) => {
    if (!canCreateTaxDocument) return;
    if (type !== "6.6" && type !== "tds") return;
    generatedDocumentTab.current = window.open("about:blank", "_blank");
    generateDocumentMutation.mutate({
      documentType: type === "tds" ? "tds-certificate" : "mushak-6.6",
      filters: certificateFilters,
    });
  };

  const excelMutation = useMutation({
    mutationFn: () =>
      downloadVdsTdsExcel({
        ...(supplierId ? { supplierId } : {}),
        ...(vatCodeId ? { vatCodeId } : {}),
        ...(supplyType ? { supplyType } : {}),
        ...(status ? { status } : {}),
        ...(searchTerm ? { searchTerm } : {}),
        ...(date?.from
          ? {
              startFrom: format(date.from, "yyyy-MM-dd"),
              endTo: format(date.to ?? date.from, "yyyy-MM-dd"),
            }
          : {}),
      }),
    onSuccess: () => toast.success("Excel downloaded successfully"),
    onError: (error: Error) =>
      toast.error("Could not download Excel", {
        description: error.message,
      }),
  });

  const renderSkeletons = () => {
    return Array.from({ length: 5 }).map((_, index) => (
      <TableRow key={`skeleton-${index}`} className="hover:bg-transparent">
        <TableCell>
          <Skeleton className="h-4 w-6" />
        </TableCell>
        <TableCell>
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </TableCell>
        <TableCell>
          <Skeleton className="h-4 w-24" />
        </TableCell>
        <TableCell>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-20" />
          </div>
        </TableCell>
        <TableCell>
          <div className="space-y-2">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-24" />
          </div>
        </TableCell>
        <TableCell>
          <Skeleton className="h-5 w-24 font-bold" />
        </TableCell>
        <TableCell>
          <div className="space-y-1">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-5 w-28" />
          </div>
        </TableCell>
        <TableCell className="text-center">
          <Skeleton className="mx-auto h-6 w-16 rounded-full" />
        </TableCell>
        <TableCell className="text-right">
          <Skeleton className="ml-auto h-8 w-8 rounded-md" />
        </TableCell>
      </TableRow>
    ));
  };

  return (
    <>
      <VdsTdsFilter
        searchInput={searchInput}
        onSearchChange={setSearchInput}
        onSearchSubmit={() => {
          setSearchTerm(searchInput.trim());
          setPage(1);
        }}
        date={date}
        setDate={handleDateChange}
        supplierId={supplierId}
        setSupplierId={handleSupplierChange}
        vatCodeId={vatCodeId}
        setVatCodeId={handleVatCodeChange}
        supplyType={supplyType}
        setSupplyType={handleSupplyTypeChange}
        status={status}
        setStatus={handleStatusChange}
        onClearFilters={handleClearFilters}
      />
      <Card className="w-full max-w-full overflow-hidden pt-0 shadow-md">
        <CardHeader className="bg-primary/5 flex flex-wrap items-center justify-between gap-3 border-b p-4">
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                disabled={searchPending}
                className="h-9 shrink-0 bg-white"
              >
                <Printer className="text-primary mr-2 size-4" /> Reports
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-56">
              <DropdownMenuLabel>Reports & exports</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {canCreateTaxDocument && (
                <>
                  {canReviewDocuments && (
                    <DropdownMenuItem
                      onClick={issueSupplierBatch}
                      disabled={
                        batchMutation.isPending ||
                        generateDocumentMutation.isPending
                      }
                    >
                      <FileText className="mr-2 size-4" />
                      {batchMutation.isPending
                        ? "Issuing supplier certificates…"
                        : "Mushak 6.6 per supplier"}
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem
                    onClick={() => handleGenerateReport("6.6")}
                    className="cursor-pointer"
                    disabled={generateDocumentMutation.isPending}
                  >
                    <FileText className="text-muted-foreground mr-2 size-4" />
                    {generateDocumentMutation.isPending
                      ? "Generating & saving..."
                      : "Mushak 6.6"}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleGenerateReport("tds")}
                    disabled={generateDocumentMutation.isPending}
                    className="cursor-pointer"
                  >
                    <FileText className="mr-2 size-4" /> TDS certificate
                  </DropdownMenuItem>
                </>
              )}
              <DropdownMenuItem asChild className="cursor-pointer">
                <a
                  href="/vds-tds/tds-return"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <FileText className="mr-2 size-4" /> TDS Return
                </a>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => excelMutation.mutate()}
                disabled={excelMutation.isPending}
                className="cursor-pointer"
              >
                <FileSpreadsheet className="mr-2 size-4" />
                {excelMutation.isPending
                  ? "Downloading Excel..."
                  : "Download Excel (.xlsx)"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardHeader>

        <CardContent className="p-0">
          <ScrollArea className="w-full max-w-full overflow-x-auto">
            <Table className="w-full min-w-225 whitespace-pre-line">
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="w-16">SL</TableHead>
                  <TableHead>Supplier</TableHead>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Base Amount</TableHead>
                  <TableHead>Deductions (VDS & TDS)</TableHead>
                  <TableHead>Net Payable</TableHead>
                  <TableHead>Challans</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  renderSkeletons()
                ) : isError ? (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={tableColumnCount}>
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia
                            variant="icon"
                            className="bg-destructive/10 text-destructive"
                          >
                            <AlertCircle />
                          </EmptyMedia>
                          <EmptyTitle>Failed to load records</EmptyTitle>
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
                ) : vdsTdsList && vdsTdsList.length > 0 ? (
                  vdsTdsList.map((item, index) => (
                    <TableRow
                      key={(item as any)._id}
                      className="hover:bg-muted/30 group even:bg-muted/10 transition-colors odd:bg-transparent"
                    >
                      <TableCell className="text-muted-foreground">
                        {((page - 1) * limit + index + 1)
                          .toString()
                          .padStart(2, "0")}
                      </TableCell>

                      <TableCell>
                        <div>{item.supplierName}</div>
                        {item.supplierBinNumber && (
                          <div className="text-muted-foreground mt-0.5 text-xs">
                            BIN No.:{" "}
                            <span className="text-foreground">
                              {item.supplierBinNumber}
                            </span>
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        <div>{item.invoiceNo || "—"}</div>
                        <div className="text-muted-foreground mt-0.5 text-xs">
                          <span className="text-foreground">
                            {item.invoiceDate
                              ? formatDate(item.invoiceDate)
                              : "-"}
                          </span>
                        </div>
                        {item.mushakNo && (
                          <div className="text-muted-foreground mt-0.5 text-xs">
                            Mushak 6.3: {item.mushakNo}
                          </div>
                        )}
                      </TableCell>

                      <TableCell>
                        <div>
                          ৳ {Number(item.invoiceAmount ?? 0).toFixed(2)}
                        </div>
                        <div className="text-muted-foreground mt-0.5 text-xs">
                          {item.isIncludedInVat
                            ? "Inclusive VAT"
                            : "Exclusive VAT"}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="text-sm">
                          VDS ({item.isIncludedInVat ? "Included" : "Excluded"}
                          ): ৳ {Number(item.vdsAmount ?? 0).toFixed(2)}
                        </div>
                        <div className="text-sm">
                          TDS: ৳ {Number(item.tdsAmount ?? 0).toFixed(2)}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div>
                          ৳ {Number(item.netPayableAmount ?? 0).toFixed(2)}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-col items-start gap-1.5">
                          {(
                            [
                              ["VDS", item.vdsChallanCreated, item.vdsAmount],
                              ["TDS", item.tdsChallanCreated, item.tdsAmount],
                            ] as const
                          ).map(([label, created, amount]) => (
                            <Badge
                              key={label}
                              variant="outline"
                              className={cn(
                                "gap-1.5 text-xs font-normal whitespace-nowrap",
                                created
                                  ? "border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                  : "text-muted-foreground",
                              )}
                            >
                              <span
                                className={cn(
                                  "size-1.5 rounded-full",
                                  created
                                    ? "bg-emerald-500"
                                    : "bg-muted-foreground/40",
                                )}
                                aria-hidden="true"
                              />
                              {label}:{" "}
                              {created
                                ? "Created"
                                : Number(amount ?? 0) > 0
                                  ? "Not created"
                                  : "Not required"}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant="outline"
                          className={cn(
                            "font-normal capitalize",
                            item.status === "finalized" &&
                              "border-emerald-600 bg-emerald-500/15 text-emerald-600",
                            item.status === "cancelled" &&
                              "border-red-600 bg-red-500/15 text-red-600",
                            item.status === "draft" &&
                              "border-yellow-600 bg-yellow-500/15 text-yellow-600",
                          )}
                        >
                          {item.status}
                        </Badge>
                      </TableCell>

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
                              <DropdownMenuItem
                                className="cursor-pointer"
                                onSelect={async (event) => {
                                  event.preventDefault();
                                  const container =
                                    document.activeElement?.closest<HTMLElement>(
                                      '[role="menu"]',
                                    ) ?? document.body;
                                  try {
                                    await copyText(
                                      formatAssessmentSummary(item),
                                      container,
                                    );
                                    toast.success(
                                      "Assessment summary copied to clipboard",
                                    );
                                  } catch {
                                    toast.error("Could not copy the summary", {
                                      description:
                                        "Please allow clipboard access and try again.",
                                    });
                                  }
                                }}
                              >
                                <ClipboardCopy className="size-4" />
                                Copy summary
                              </DropdownMenuItem>
                              {canUpdateVdsTds && (
                                <DropdownMenuItem
                                  className="cursor-pointer"
                                  onClick={() =>
                                    router.push(`/vds-tds/edit/${item._id}`)
                                  }
                                >
                                  <Edit className="size-4" />
                                  Edit Record
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuGroup>

                            {canDeleteVdsTds && (
                              <>
                                {canUpdateVdsTds && <DropdownMenuSeparator />}
                                <DropdownMenuGroup>
                                  <DropdownMenuItem
                                    className="cursor-pointer"
                                    variant="destructive"
                                    onClick={() =>
                                      setDialogConfig({
                                        isOpen: true,
                                        action: "delete",
                                        recordId: (item as any)._id,
                                      })
                                    }
                                  >
                                    <Trash2 className="size-4" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuGroup>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow className="hover:bg-transparent">
                    <TableCell colSpan={tableColumnCount} className="h-96">
                      <Empty>
                        <EmptyHeader>
                          <EmptyMedia variant="icon">
                            <Receipt className="text-muted-foreground" />
                          </EmptyMedia>
                          <EmptyTitle>No Assessments Found</EmptyTitle>
                          <EmptyDescription>
                            {searchTerm
                              ? `We couldn't find any records matching "${searchTerm}".`
                              : hasActiveFilters
                                ? "No VDS/TDS records match the selected filters."
                                : "You haven't added any VDS/TDS assessments yet."}
                          </EmptyDescription>
                        </EmptyHeader>
                        {!searchTerm &&
                          !hasActiveFilters &&
                          canCreateVdsTds && (
                            <EmptyContent>
                              <Button
                                onClick={() => router.push("/vds-tds/create")}
                              >
                                <Plus className="size-4" /> Create Assessment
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

export default VdsTdsTable;
