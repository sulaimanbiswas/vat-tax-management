"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Pagination } from "@/components/partial/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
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
import { AlertCircle, UserX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import ActivityLogsFilter from "./activity-logs-filter";
import { format } from "date-fns";
import { DateRange } from "react-day-picker";
import { fetchLoginHistory } from "@/services/login-history.service";

const LoginHistoryTable = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [date, setDate] = useState<DateRange | undefined>();
  const [userId, setUserId] = useState<string | null>(null);
  const [action, setAction] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const handleClearFilters = () => {
    setSearchTerm("");
    setDate(undefined);
    setUserId(null);
    setAction(null);
    setStatus(null);
    setPage(1);
  };

  const startDate = date?.from
    ? `${format(date.from, "yyyy-MM-dd")}T00:00:00.000Z`
    : undefined;
  const endDate = date?.to
    ? `${format(date.to, "yyyy-MM-dd")}T23:59:59.999Z`
    : undefined;
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: [
      "loginHistory",
      page,
      limit,
      searchTerm,
      userId,
      action,
      status,
      startDate,
      endDate,
    ],
    queryFn: () =>
      fetchLoginHistory(
        {
          page,
          limit,
          searchTerm,
          userId,
          action,
          status,
          startDate,
          endDate,
        }
      ),
  });

  const loginHistory = data?.data || [];
  const meta = data?.meta;

  const renderSkeletons = () => {
    return Array.from({ length: 9 }).map((_, index) => (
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
      <ActivityLogsFilter
        searchTerm={searchTerm}
        setSearchTerm={(val) => {
          setSearchTerm(val);
          setPage(1);
        }}
        date={date}
        setDate={(val) => {
          setDate(val);
          setPage(1);
        }}
        userId={userId}
        setUserId={(val) => {
          setUserId(val);
          setPage(1);
        }}
        action={action}
        setAction={(val) => {
          setAction(val);
          setPage(1);
        }}
        status={status}
        setStatus={(val) => {
          setStatus(val);
          setPage(1);
        }}
        onClearFilters={handleClearFilters}
      />
      <Card className="border-t-primary w-full max-w-full overflow-hidden border-t-4 shadow-md">
        <div className="bg-muted/20 flex items-start justify-between gap-4 border-b p-4 md:items-center">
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
        </div>

        <CardContent className="p-0">
          <ScrollArea className="w-full max-w-full overflow-x-auto">
            <Table className="w-full whitespace-pre-line">
              <TableHeader>
                <TableRow className="bg-muted/50 hover:bg-muted/50">
                  <TableHead className="w-6 font-semibold">SL</TableHead>
                  <TableHead className="font-semibold">User Details</TableHead>
                  <TableHead className="font-semibold">Email</TableHead>
                  <TableHead className="text-center font-semibold">
                    Action
                  </TableHead>
                  <TableHead className="font-semibold">IP Address</TableHead>
                  <TableHead className="max-w-62.5 font-semibold">
                    User Agent
                  </TableHead>
                  <TableHead className="font-semibold">OS</TableHead>
                  <TableHead className="text-center font-semibold">
                    Status
                  </TableHead>
                  <TableHead className="text-end font-semibold">
                    Date & Time
                  </TableHead>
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
                          <EmptyTitle>Failed to load users</EmptyTitle>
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
                ) : loginHistory && loginHistory.length > 0 ? (
                  loginHistory.map((log, index) => (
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
                          <div className="flex flex-col">
                            <span className="text-foreground">
                              {(log.userId as any)?.name || "Unknown User"}
                            </span>
                            {(log.userId as any)?.phone && (
                              <span className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
                                {(log.userId as any).phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <span className="text-sm">{log.email}</span>
                      </TableCell>

                      <TableCell className="text-center">
                        <Badge
                          variant={
                            log.action?.toLowerCase() === "login"
                              ? "default"
                              : log.action?.toLowerCase() === "logout"
                                ? "destructive"
                                : "outline"
                          }
                        >
                          {log.action}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm capitalize">
                          {log.ipAddress}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm">
                        <span
                          className="line-clamp-2 max-w-62.5 whitespace-normal"
                          title={log.userAgent}
                        >
                          {log.userAgent}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm capitalize">
                          {log.os}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            log.status.toLowerCase() === "success"
                              ? "default"
                              : "destructive"
                          }
                          className={cn("font-normal capitalize")}
                        >
                          {log.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-end">
                        <span className="text-sm">
                          {format(new Date((log as any).createdAt), "PPpp")}
                        </span>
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
                              ? `We couldn't find any users matching "${searchTerm}".`
                              : "You haven't added any users yet."}
                          </EmptyDescription>
                        </EmptyHeader>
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
    </>
  );
};

export default LoginHistoryTable;
