"use client";

import { useSiteFormatting } from "@/hooks/use-site-formatting";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ExternalLink,
  FileCheck2,
  Loader2,
  ShieldAlert,
  Trash2,
} from "lucide-react";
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
import {
  deleteTaxDocument,
  fetchTaxDocuments,
  updateTaxDocumentShare,
} from "@/services/tax-document.service";
import { ConfirmDialog } from "@/components/partial/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PERMISSIONS } from "@/constants/permission";
import { usePermission } from "@/hooks/use-permission";
import { toast } from "sonner";
import { SupplierEmailDialog } from "./supplier-email-dialog";

export default function GeneratedDocumentsTable({
  batchId,
}: {
  batchId?: string;
}) {
  const { formatDate } = useSiteFormatting();
  const [page, setPage] = useState(1);
  const [emailDocument, setEmailDocument] = useState<string | null>(null);
  const [selectedDocument, setSelectedDocument] = useState<any | null>(null);
  const [shareLink, setShareLink] = useState("");
  const [documentToRevoke, setDocumentToRevoke] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const { hasPermission } = usePermission();
  const canDelete = hasPermission([PERMISSIONS.DELETE_TAX_DOCUMENT]);
  const canShare = hasPermission([PERMISSIONS.CREATE_TAX_DOCUMENT]);
  const limit = 10;
  const { data, isLoading, isError } = useQuery({
    queryKey: ["tax-documents", batchId, page],
    queryFn: () => fetchTaxDocuments({ page, limit, batchId }),
  });
  const documents: any[] = data?.data || [];
  const totalPages = Math.ceil((data?.meta?.total || 0) / limit);

  const shareMutation = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "issue" | "revoke" }) =>
      updateTaxDocumentShare(id, action),
    onSuccess: async ({ data, message }, { id }) => {
      if (data) {
        const path =
          data.documentType === "tds-certificate"
            ? "/share/tds-certificate"
            : "/share/mushak/6.6";
        const url = new URL(path, window.location.origin);
        url.searchParams.set("id", id);
        url.hash = new URLSearchParams({ share: data.token }).toString();
        setShareLink(url.toString());
      } else {
        setDocumentToRevoke(null);
        toast.success(message);
      }
      await queryClient.invalidateQueries({ queryKey: ["tax-documents"] });
    },
    onError: (error: any) =>
      toast.error(
        error.response?.data?.message || "Could not update document sharing.",
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTaxDocument,
    onSuccess: async () => {
      toast.success("Generated document deleted", {
        description:
          "The document was removed. Its document number will not be reused.",
      });
      setSelectedDocument(null);
      if (documents.length === 1 && page > 1) setPage((value) => value - 1);
      await queryClient.invalidateQueries({ queryKey: ["tax-documents"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
    },
    onError: (error: any) => {
      toast.error("Could not delete generated document", {
        description:
          error.response?.data?.message ||
          "Please refresh the page and try again.",
      });
    },
  });

  return (
    <div className="space-y-6">
      {emailDocument && (
        <SupplierEmailDialog
          id={emailDocument}
          onClose={() => setEmailDocument(null)}
        />
      )}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Generated Tax Documents
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          {batchId
            ? "Review and send the certificates from this supplier batch."
            : "Permanent, numbered snapshots of issued Mushak and TDS forms."}
        </p>
        {batchId && (
          <Link
            href="/tax-documents"
            className="text-primary text-sm underline"
          >
            View all documents
          </Link>
        )}
      </div>
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="flex items-center gap-2 text-base">
            <FileCheck2 className="text-primary size-5" /> Issued document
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
                <TableHead>Tax total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-48 text-center">
                    <Loader2 className="text-primary mx-auto size-6 animate-spin" />
                  </TableCell>
                </TableRow>
              ) : isError ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-destructive h-48 text-center"
                  >
                    Could not load generated documents.
                  </TableCell>
                </TableRow>
              ) : documents.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-muted-foreground h-48 text-center"
                  >
                    No tax document has been generated yet.
                  </TableCell>
                </TableRow>
              ) : (
                documents.map((doc) => (
                  <TableRow key={doc._id}>
                    <TableCell className="font-medium">
                      {doc.documentNumber}
                      {doc.supplierRecipient?.name && (
                        <p className="text-muted-foreground text-xs">
                          {doc.supplierRecipient.name}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      {doc.documentType === "tds-certificate"
                        ? "TDS certificate"
                        : "Mushak 6.6"}
                    </TableCell>
                    <TableCell>{formatDate(doc.issueDate)}</TableCell>
                    <TableCell className="text-xs">
                      {doc.periodStart ? formatDate(doc.periodStart) : "—"} –{" "}
                      {doc.periodEnd ? formatDate(doc.periodEnd) : "—"}
                    </TableCell>
                    <TableCell>{doc.totals?.recordCount || 0}</TableCell>
                    <TableCell>
                      ৳{" "}
                      {Number(
                        (doc.documentType === "tds-certificate"
                          ? doc.totals?.tdsAmount
                          : doc.totals?.vdsAmount) || 0,
                      ).toLocaleString("en-BD", { minimumFractionDigits: 2 })}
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
                      {doc.supplierDelivery && (
                        <p className="text-muted-foreground mt-1 text-xs">
                          {doc.supplierDelivery.status === "sent"
                            ? `Emailed ${formatDate(doc.supplierDelivery.sentAt, true)}`
                            : doc.supplierDelivery.status === "sending"
                              ? "Email in progress"
                              : "Email failed"}
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link
                            href={`${doc.documentType === "tds-certificate" ? "/share/tds-certificate" : "/share/mushak/6.6"}?id=${doc._id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <ExternalLink className="size-4" /> Open
                          </Link>
                        </Button>
                        {canShare &&
                          doc.status === "issued" &&
                          doc.documentType === "mushak-6.6" &&
                          doc.supplierRecipient && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEmailDocument(doc._id)}
                            >
                              {doc.supplierDelivery?.status === "sent"
                                ? "Email details"
                                : "Email supplier"}
                            </Button>
                          )}
                        {canShare && doc.status === "issued" && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={shareMutation.isPending}
                            onClick={() =>
                              shareMutation.mutate({
                                id: doc._id,
                                action: "issue",
                              })
                            }
                          >
                            {doc.shareExpiresAt &&
                            new Date(doc.shareExpiresAt) > new Date()
                              ? "Replace link"
                              : "Share"}
                          </Button>
                        )}
                        {canShare &&
                          doc.shareExpiresAt &&
                          new Date(doc.shareExpiresAt) > new Date() && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={shareMutation.isPending}
                              onClick={() => setDocumentToRevoke(doc._id)}
                            >
                              Revoke link
                            </Button>
                          )}
                        {canDelete && (
                          <Button
                            size="sm"
                            variant="destructive"
                            aria-label={`Delete ${doc.documentNumber}`}
                            title="Delete generated document"
                            disabled={deleteMutation.isPending}
                            onClick={() => setSelectedDocument(doc)}
                          >
                            {deleteMutation.isPending &&
                            selectedDocument?._id === doc._id ? (
                              <Loader2 className="animate-spin" />
                            ) : (
                              <>
                                <Trash2 className="size-3.5" /> Delete
                              </>
                            )}
                          </Button>
                        )}
                      </div>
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

      <Dialog
        open={Boolean(shareLink)}
        onOpenChange={(open) => {
          if (!open) setShareLink("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share certificate</DialogTitle>
            <DialogDescription>
              The link expires after 24 hours and replaces any previous link.
            </DialogDescription>
          </DialogHeader>
          <Input
            aria-label="Certificate share link"
            readOnly
            value={shareLink}
            onFocus={(event) => event.currentTarget.select()}
          />
          <Button
            onClick={() =>
              void navigator.clipboard
                .writeText(shareLink)
                .then(() => toast.success("Link copied"))
                .catch(() =>
                  toast.error("Select the link to copy it manually."),
                )
            }
          >
            Copy link
          </Button>
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        isOpen={Boolean(documentToRevoke)}
        onClose={() => setDocumentToRevoke(null)}
        onConfirm={() => {
          if (documentToRevoke)
            shareMutation.mutate({ id: documentToRevoke, action: "revoke" });
        }}
        title="Revoke certificate link?"
        description="Recipients will need a new link to open this certificate."
        confirmText="Revoke link"
        cancelText="Keep link"
        variant="destructive"
      />
      <ConfirmDialog
        isOpen={Boolean(selectedDocument)}
        onClose={() => setSelectedDocument(null)}
        onConfirm={() => {
          if (selectedDocument?._id) {
            deleteMutation.mutate(selectedDocument._id);
          }
        }}
        title="Delete generated document?"
        description={
          <span>
            <strong className="text-foreground">
              {selectedDocument?.documentNumber}
            </strong>{" "}
            will be permanently removed. The source VDS/TDS records will stay
            intact and this document number will not be reused. This action
            cannot be undone.
          </span>
        }
        icon={<ShieldAlert className="size-6" />}
        confirmText="Delete permanently"
        cancelText="Keep document"
        variant="destructive"
      />
    </div>
  );
}
