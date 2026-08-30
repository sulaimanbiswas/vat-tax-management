"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ExternalLink, FileCheck2, Loader2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Pagination } from "@/components/partial/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { fetchTaxDocuments } from "@/services/tax-document.service";

export default function GeneratedDocumentsTable() {
  const [page, setPage] = useState(1);
  const limit = 10;
  const { data, isLoading, isError } = useQuery({
    queryKey: ["tax-documents", page],
    queryFn: () => fetchTaxDocuments({ page, limit }),
  });
  const documents: any[] = data?.data || [];
  const totalPages = Math.ceil((data?.meta?.total || 0) / limit);

  return (
    <div className="space-y-6 py-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Generated Tax Documents
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Permanent, numbered snapshots of issued Mushak and future statutory
          forms.
        </p>
      </div>
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileCheck2 className="size-5 text-primary" /> Issued document
            register
          </CardTitle>
          <CardDescription>
            Previously generated documents always retain the exact company and
            transaction data used at issue time.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Document number</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Issue date</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Records</TableHead>
                <TableHead>VDS total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-48 text-center">
                    <Loader2 className="mx-auto size-6 animate-spin text-primary" />
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-48 text-center text-destructive"
                  >
                    Could not load generated documents.
                  </TableCell>
                </TableRow>
              ) : documents.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="h-48 text-center text-muted-foreground"
                  >
                    No tax document has been generated yet.
                  </TableCell>
                </TableRow>
              ) : (
                documents.map((doc) => (
                  <TableRow key={doc._id}>
                    <TableCell className="font-medium">
                      {doc.documentNumber}
                    </TableCell>
                    <TableCell>Mushak 6.6</TableCell>
                    <TableCell>
                      {format(new Date(doc.issueDate), "dd MMM yyyy")}
                    </TableCell>
                    <TableCell className="text-xs">
                      {doc.periodStart
                        ? format(new Date(doc.periodStart), "dd MMM yy")
                        : "—"}{" "}
                      –{" "}
                      {doc.periodEnd
                        ? format(new Date(doc.periodEnd), "dd MMM yy")
                        : "—"}
                    </TableCell>
                    <TableCell>{doc.totals?.recordCount || 0}</TableCell>
                    <TableCell>
                      ৳{" "}
                      {Number(doc.totals?.vdsAmount || 0).toLocaleString(
                        "en-BD",
                        { minimumFractionDigits: 2 },
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          doc.status === "issued"
                            ? "border-emerald-500 text-emerald-600"
                            : "border-red-500 text-red-600"
                        }
                      >
                        {doc.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="outline">
                        <Link href={`/share/mushak/6.6?id=${doc._id}`}>
                          <ExternalLink className="mr-2 size-4" /> Open
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
        {totalPages > 1 && (
          <div className="border-t p-4">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          </div>
        )}
      </Card>
    </div>
  );
}
