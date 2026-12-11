"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { format, formatDistanceToNow } from "date-fns";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  CircleAlert,
  FileCheck2,
  FilePlus2,
  Landmark,
  ReceiptText,
  RefreshCcw,
  ShieldCheck,
  Truck,
  UsersRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/context/auth-context";
import { dashboardReadPermissions, PERMISSIONS } from "@/constants/permission";
import { usePermission } from "@/hooks/use-permission";
import {
  DashboardSummary,
  fetchDashboardSummary,
} from "@/services/dashboard.service";

const compactNumber = new Intl.NumberFormat("en-BD", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const money = (value: number) => `৳ ${compactNumber.format(value || 0)}`;

const humanizeAction = (value: string) =>
  value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/(^|\s)\S/g, (letter) => letter.toUpperCase());

const DashboardLoading = () => (
  <div className="mx-auto w-full max-w-[1600px] space-y-4 pb-8">
    <Skeleton className="h-52 rounded-none" />
    <div className="border-border/80 bg-border/80 grid gap-px border sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="bg-card p-6">
          <Skeleton className="h-3 w-24 rounded-none" />
          <Skeleton className="mt-5 h-8 w-36 rounded-none" />
        </div>
      ))}
    </div>
    <div className="grid gap-4 xl:grid-cols-[1.55fr_0.85fr]">
      <Skeleton className="h-95 rounded-none" />
      <Skeleton className="h-95 rounded-none" />
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const { hasPermission } = usePermission();
  const canReadSummary = hasPermission(dashboardReadPermissions);
  const canCreateAssessment = hasPermission([PERMISSIONS.CREATE_VDS_TDS]);
  const { data, isLoading, isError, refetch, isFetching } =
    useQuery<DashboardSummary>({
      queryKey: ["dashboard-summary"],
      queryFn: fetchDashboardSummary,
      enabled: canReadSummary,
      refetchInterval: 60_000,
      staleTime: 30_000,
    });

  if (isLoading) return <DashboardLoading />;

  if (!canReadSummary) {
    return (
      <section className="border-border/80 bg-card border p-6">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Your role has no access to dashboard summaries.
        </p>
      </section>
    );
  }

  if (isError || !data) {
    return (
      <section className="border-border/80 bg-card mx-auto grid min-h-105 w-full max-w-[1600px] place-items-center border p-8 text-center">
        <div className="max-w-md">
          <span className="bg-destructive/10 text-destructive mx-auto grid size-12 place-items-center">
            <CircleAlert className="size-5" />
          </span>
          <h1 className="mt-5 text-xl font-semibold tracking-[-0.035em]">
            Dashboard data is temporarily unavailable
          </h1>
          <p className="text-muted-foreground mt-2 text-sm leading-6">
            Your records are safe. Try loading the live workspace summary again.
          </p>
          <Button className="mt-6" onClick={() => refetch()}>
            <RefreshCcw className="size-4" /> Reload dashboard
          </Button>
        </div>
      </section>
    );
  }

  const { totals, period } = data;
  const quickActions = [
    [
      Truck,
      "Add supplier",
      "/suppliers/create",
      hasPermission([PERMISSIONS.CREATE_SUPPLIER]),
    ],
    [ReceiptText, "Create deduction", "/vds-tds/create", canCreateAssessment],
    [FileCheck2, "View documents", "/tax-documents", data.access.documents],
    [
      Landmark,
      "VAT codes",
      "/vat-codes",
      hasPermission([PERMISSIONS.READ_VAT_CODE]),
    ],
  ] as const;
  const visibleActions = quickActions.filter(([, , , allowed]) => allowed);
  const hasDrafts = totals.draft > 0;
  const headline = totals.records
    ? hasDrafts
      ? `${totals.draft} record${totals.draft === 1 ? "" : "s"} need review.`
      : `${totals.records} active record${totals.records === 1 ? "" : "s"} are up to date.`
    : `Your ${period.label} workspace is ready.`;
  const supportCopy = totals.records
    ? `Showing cumulative values from every active VDS/TDS record. ${period.records} record${period.records === 1 ? "" : "s"} belong to ${period.label}. Refreshed ${formatDistanceToNow(new Date(data.generatedAt), { addSuffix: true })}.`
    : "Create your first VDS/TDS assessment to start the live compliance overview.";

  const metrics = [
    {
      label: "Tax base",
      value: money(totals.invoiceAmount),
      change: `${totals.records} total records`,
      detail: "All active records",
    },
    {
      label: "VDS payable",
      value: money(totals.vdsAmount),
      change: `${totals.finalized} finalized`,
      detail: "Cumulative amount",
    },
    {
      label: "TDS payable",
      value: money(totals.tdsAmount),
      change: `${totals.generatedDocuments} issued`,
      detail: `${totals.generatedDocuments} documents issued`,
    },
    {
      label: "Period reviewed",
      value: `${period.completion}%`,
      change: `${period.finalizedRecords} finalized`,
      detail: `${period.openRecords} awaiting review`,
    },
  ];

  return (
    <div className="dashboard-surface mx-auto w-full max-w-[1600px] pb-8">
      <section className="border-border/80 bg-card relative overflow-hidden border">
        <div className="landing-grid pointer-events-none absolute inset-0 opacity-35" />
        <div className="relative flex flex-col justify-between gap-8 px-5 py-7 sm:px-7 lg:flex-row lg:items-end lg:px-9 lg:py-9">
          <div>
            <div className="text-primary mb-4 flex items-center gap-3 text-[10px] font-semibold tracking-[0.18em] uppercase">
              <span className="bg-primary size-1.5" />
              Live compliance command center
              {isFetching && <RefreshCcw className="size-3 animate-spin" />}
            </div>
            <h1 className="text-3xl font-semibold tracking-tighter sm:text-4xl">
              {headline}
            </h1>
            <p className="text-muted-foreground mt-3 max-w-2xl text-sm leading-6">
              {supportCopy}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            {data.access.vdsTds && (
              <Button variant="outline" size="lg" asChild>
                <Link href="/vds-tds">
                  Review obligations <ArrowUpRight className="size-3.5" />
                </Link>
              </Button>
            )}
            {canCreateAssessment && (
              <Button size="lg" asChild>
                <Link href="/vds-tds/create">
                  <FilePlus2 className="size-4" /> New VDS / TDS
                </Link>
              </Button>
            )}
          </div>
        </div>
      </section>

      <section
        className="border-border/80 bg-card mt-4 grid border sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Live key metrics"
      >
        {metrics.map((metric, index) => (
          <article
            key={metric.label}
            className={`min-h-32 p-5 sm:p-6 ${index % 2 ? "border-l" : ""} ${index > 1 ? "border-t xl:border-t-0" : ""} border-border/80 xl:border-l xl:first:border-l-0`}
          >
            <div className="text-muted-foreground text-[10px] font-semibold tracking-[0.08em] uppercase">
              {metric.label}
            </div>
            <div className="mt-4 flex items-end justify-between gap-3">
              <div className="text-2xl font-semibold tracking-[-0.045em] sm:text-3xl">
                {metric.value}
              </div>
              <div className="max-w-28 text-right">
                <div className="text-primary text-[11px] font-semibold">
                  {metric.change}
                </div>
                <div className="text-muted-foreground mt-0.5 text-[9px]">
                  {metric.detail}
                </div>
              </div>
            </div>
          </article>
        ))}
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1.55fr_0.85fr]">
        <section className="border-border/80 bg-card overflow-hidden border">
          <div className="border-border/80 flex flex-col justify-between gap-4 border-b px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold tracking-tight">
                  Review queue
                </h2>
                <span className="bg-amber-500/10 px-2 py-0.5 text-[9px] font-semibold text-amber-700 dark:text-amber-400">
                  {data.reviewQueue.length} open
                </span>
              </div>
              <p className="text-muted-foreground mt-1 text-xs">
                Latest draft records awaiting final review
              </p>
            </div>
            {data.access.vdsTds && (
              <Button variant="link" size="sm" asChild>
                <Link href="/vds-tds">
                  View complete register <ArrowRight className="size-3.5" />
                </Link>
              </Button>
            )}
          </div>

          {data.reviewQueue.length ? (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5 sm:pl-6">Supplier</TableHead>
                  <TableHead className="hidden md:table-cell">Date</TableHead>
                  <TableHead>Deduction</TableHead>
                  <TableHead className="hidden lg:table-cell">Owner</TableHead>
                  <TableHead className="pr-5 text-right sm:pr-6">
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.reviewQueue.map((row) => (
                  <TableRow key={row.id} className="h-16.5">
                    <TableCell className="pl-5 sm:pl-6">
                      <div className="text-xs font-semibold">
                        {row.supplierName}
                      </div>
                      <div className="text-muted-foreground mt-1 font-mono text-[9px]">
                        {row.invoiceNo}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground hidden text-[11px] md:table-cell">
                      {format(new Date(row.invoiceDate), "dd MMM yyyy")}
                    </TableCell>
                    <TableCell className="text-xs font-semibold">
                      {money(row.vdsAmount + row.tdsAmount)}
                    </TableCell>
                    <TableCell className="text-muted-foreground hidden text-[11px] lg:table-cell">
                      {row.owner}
                    </TableCell>
                    <TableCell className="pr-5 text-right sm:pr-6">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                        <span className="size-1.5 bg-amber-500" /> Draft
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="grid min-h-64 place-items-center px-6 py-12 text-center">
              <div>
                <span className="bg-primary/10 text-primary mx-auto grid size-10 place-items-center">
                  <BadgeCheck className="size-5" />
                </span>
                <div className="mt-4 text-sm font-semibold">
                  No draft records waiting
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  New drafts will appear here automatically.
                </p>
              </div>
            </div>
          )}
        </section>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <section className="border-border/80 overflow-hidden border bg-[#122019] text-white dark:border-white/10">
            <div className="p-6">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.12em] text-[#58d7a7] uppercase">
                  <CalendarDays className="size-4" /> Current period
                </div>
                <span className="text-[9px] text-white/40 uppercase">
                  {period.label}
                </span>
              </div>
              <div className="mt-7 flex items-end justify-between">
                <div>
                  <div className="text-4xl font-semibold tracking-[-0.055em]">
                    {period.completion}%
                  </div>
                  <div className="mt-2 text-xs text-white/50">
                    {period.finalizedRecords} finalized · {period.openRecords}{" "}
                    open
                  </div>
                </div>
                <div className="grid size-10 place-items-center border border-[#58d7a7]/30 bg-[#58d7a7]/10 text-[#58d7a7]">
                  <BadgeCheck className="size-5" />
                </div>
              </div>
              <div className="mt-6 h-1.5 bg-white/10">
                <div
                  className="h-full bg-[#58d7a7] transition-[width] duration-500"
                  style={{ width: `${period.completion}%` }}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 border-t border-white/12">
              <div className="p-4">
                <div className="text-[9px] text-white/38 uppercase">
                  Active suppliers
                </div>
                <div className="mt-1 text-xs font-semibold">
                  {totals.activeSuppliers.toLocaleString("en-BD")}
                </div>
              </div>
              <div className="border-l border-white/12 p-4">
                <div className="text-[9px] text-white/38 uppercase">
                  Net payable
                </div>
                <div className="mt-1 text-xs font-semibold text-[#58d7a7]">
                  {money(totals.netPayableAmount)}
                </div>
              </div>
            </div>
          </section>

          <section className="border-border/80 bg-card border p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold tracking-[-0.02em]">
                  Workspace health
                </h2>
                <p className="text-muted-foreground mt-1 text-[10px]">
                  Based on your live records
                </p>
              </div>
              <ShieldCheck className="text-primary size-5" />
            </div>
            <div className="mt-6 space-y-4">
              {[
                {
                  icon: UsersRound,
                  label: "Supplier register",
                  detail: `${totals.activeSuppliers} active suppliers`,
                  warning: false,
                },
                {
                  icon: FileCheck2,
                  label: "Documents",
                  detail: `${totals.generatedDocuments} issued in total`,
                  warning: false,
                },
                {
                  icon: hasDrafts ? CircleAlert : BadgeCheck,
                  label: "Pending review",
                  detail: hasDrafts
                    ? `${totals.draft} draft records need attention`
                    : "No draft records outstanding",
                  warning: hasDrafts,
                },
              ].map(({ icon: StatusIcon, label, detail, warning }) => (
                <div key={label} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 grid size-6 shrink-0 place-items-center ${warning ? "bg-amber-500/10 text-amber-600" : "bg-primary/10 text-primary"}`}
                  >
                    <StatusIcon className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold">{label}</div>
                    <div className="text-muted-foreground mt-0.5 text-[9px]">
                      {detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.35fr]">
        <section className="border-border/80 bg-card border p-5 sm:p-6">
          <div>
            <h2 className="text-sm font-semibold tracking-[-0.02em]">
              Quick actions
            </h2>
            <p className="text-muted-foreground mt-1 text-[10px]">
              Common compliance tasks for {user?.name || "your workspace"}
            </p>
          </div>
          <div className="border-border/80 mt-6 grid grid-cols-2 border">
            {visibleActions.map(([ActionIcon, label, href], index) => {
              return (
                <Link
                  key={label}
                  href={href}
                  className={`group hover:bg-primary/6 flex min-h-24 flex-col justify-between p-4 transition-colors ${index % 2 ? "border-l" : ""} ${index > 1 ? "border-t" : ""} border-border/80`}
                >
                  <ActionIcon className="text-primary size-4" />
                  <span className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    {label}
                    <ArrowUpRight className="text-muted-foreground group-hover:text-primary size-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        <section className="border-border/80 bg-card border p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold tracking-[-0.02em]">
                Recent activity
              </h2>
              <p className="text-muted-foreground mt-1 text-[10px]">
                Latest recorded changes across your workspace
              </p>
            </div>
            {data.access.activity && (
              <Button variant="link" size="sm" asChild>
                <Link href="/activity-logs">Full audit trail</Link>
              </Button>
            )}
          </div>
          <div className="border-border/80 mt-5 border-t">
            {data.recentActivity.length ? (
              data.recentActivity.map((item) => (
                <div
                  key={item.id}
                  className="border-border/80 grid grid-cols-[32px_1fr_auto] items-center gap-3 border-b py-3.5"
                >
                  <span
                    className={`grid size-8 place-items-center ${item.status === "success" ? "bg-primary/8 text-primary" : "bg-destructive/10 text-destructive"}`}
                  >
                    <Activity className="size-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-semibold">
                      {humanizeAction(item.action)}
                    </div>
                    <div className="text-muted-foreground mt-1 truncate text-[9px]">
                      {item.user} · {item.method} {item.endpoint}
                    </div>
                  </div>
                  <div className="text-muted-foreground text-[9px]">
                    {formatDistanceToNow(new Date(item.createdAt), {
                      addSuffix: true,
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="grid min-h-40 place-items-center text-center">
                <div>
                  <Activity className="text-muted-foreground mx-auto size-5" />
                  <p className="mt-3 text-xs font-semibold">
                    No activity available yet
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
