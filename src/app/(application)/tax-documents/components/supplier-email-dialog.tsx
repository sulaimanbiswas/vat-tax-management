"use client";

import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  fetchMushakEmailRecipient,
  sendMushakEmail,
} from "@/services/tax-document.service";
import { toast } from "sonner";

export function SupplierEmailDialog({
  id,
  onClose,
}: {
  id: string;
  onClose: () => void;
}) {
  const client = useQueryClient();
  const recipient = useQuery({
    queryKey: ["supplier-certificate-email", id],
    queryFn: () => fetchMushakEmailRecipient(id),
    staleTime: 0,
    refetchOnMount: "always",
  });
  const send = useMutation({
    mutationFn: (email: string) => sendMushakEmail(id, email),
    onSuccess: ({ message }) => {
      void client.invalidateQueries({ queryKey: ["tax-documents"] });
      void client.invalidateQueries({
        queryKey: ["supplier-certificate-email", id],
      });
      toast.success(message);
      onClose();
    },
    onError: () => {
      void recipient.refetch();
      void client.invalidateQueries({ queryKey: ["tax-documents"] });
    },
  });
  const data = recipient.data;
  const delivery = data?.delivery;
  const email = data?.email;
  const error = send.error || recipient.error;
  const errorMessage =
    (error as { response?: { data?: { message?: string } } } | null)?.response
      ?.data?.message || error?.message;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !send.isPending) onClose();
      }}
    >
      <DialogContent showCloseButton={!send.isPending}>
        <DialogHeader>
          <DialogTitle>Email Mushak 6.6</DialogTitle>
          <DialogDescription>
            Review the supplier and saved email before sending the PDF.
          </DialogDescription>
        </DialogHeader>
        {recipient.isPending && <p role="status">Loading recipient…</p>}
        {data && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
            <dt>Supplier</dt>
            <dd className="break-all">{data.name}</dd>
            <dt>To</dt>
            <dd className="break-all">
              {email || "No email saved on the supplier record"}
            </dd>
            <dt>Certificate</dt>
            <dd>
              <Link
                className="text-primary underline"
                href={`/share/mushak/6.6?id=${id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                {data.documentNumber}
              </Link>
            </dd>
          </dl>
        )}
        {delivery?.status === "sent" && (
          <p role="status">
            Mail server accepted the email to {delivery.email}.
          </p>
        )}
        {delivery?.status === "sending" && (
          <p role="status">
            Delivery is already in progress or awaiting confirmation.
          </p>
        )}
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {errorMessage}
          </p>
        )}
        <DialogFooter>
          <Button variant="outline" disabled={send.isPending} onClick={onClose}>
            Close
          </Button>
          <Button
            disabled={
              !email ||
              recipient.isFetching ||
              recipient.isError ||
              send.isPending ||
              delivery?.status === "sent" ||
              delivery?.status === "sending"
            }
            onClick={() => {
              if (email) send.mutate(email);
            }}
          >
            {send.isPending ? "Sending…" : "Send PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
