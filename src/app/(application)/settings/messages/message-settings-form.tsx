"use client";

import { useRef, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  Bold,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  MessageSquare,
  Save,
} from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/auth-context";
import {
  mushakEmailTemplateSchema,
  mushakEmailTokens,
  renderMushakEmail,
  type MushakEmailTemplate,
} from "@/modules/message-settings/mushak-email-template";
import {
  fetchMessageSettings,
  updateMessageSettings,
} from "@/services/message-settings.service";

const queryKey = ["message-settings"];

const previewValues = {
  "supplier.name": "Example Supplier Ltd.",
  "supplier.email": "accounts@supplier.example",
  "supplier.bin": "000000001-0101",
  "supplier.address": "Dhaka, Bangladesh",
  "company.name": "Example Company Ltd.",
  "company.bin": "000000002-0101",
  "company.address": "Savar, Dhaka",
  "certificate.number": "M66-000001",
};

const formattingOptions = [
  {
    label: "Bold",
    icon: Bold,
    type: "inline",
    marker: "**",
    placeholder: "Bold text",
  },
  {
    label: "Italic",
    icon: Italic,
    type: "inline",
    marker: "_",
    placeholder: "Italic text",
  },
  {
    label: "Heading",
    icon: Heading2,
    type: "line",
    marker: "## ",
    placeholder: "Heading",
  },
  {
    label: "Bullet list",
    icon: List,
    type: "line",
    marker: "- ",
    placeholder: "List item",
  },
  {
    label: "Numbered list",
    icon: ListOrdered,
    type: "line",
    marker: "1. ",
    placeholder: "List item",
  },
  { label: "Link", icon: Link2, type: "link" },
] as const;

type FormattingOption = (typeof formattingOptions)[number];

function TemplateEditor({ template }: { template: MushakEmailTemplate }) {
  const form = useRef<HTMLFormElement>(null);
  const [activeField, setActiveField] =
    useState<keyof MushakEmailTemplate>("body");
  const [showPreview, setShowPreview] = useState(false);
  const queryClient = useQueryClient();
  const {
    control,
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty },
  } = useForm<MushakEmailTemplate>({
    resolver: zodResolver(mushakEmailTemplateSchema),
    defaultValues: template,
  });
  const [subject, body, bodyFormat] = useWatch({
    control,
    name: ["subject", "body", "bodyFormat"],
  });
  const preview = showPreview
    ? renderMushakEmail(
        { subject, body: body.slice(0, 10000), bodyFormat },
        previewValues,
      )
    : null;
  const mutation = useMutation({
    mutationFn: updateMessageSettings,
    onSuccess: async (saved) => {
      await queryClient.cancelQueries({ queryKey });
      queryClient.setQueryData(queryKey, saved);
      reset(saved);
      toast.success("Message settings saved");
    },
    onError: (error) => {
      toast.error(
        (isAxiosError(error) && error.response?.data?.message) ||
          "Could not save message settings.",
      );
    },
  });

  function insertToken(token: string) {
    const field = form.current?.elements.namedItem(activeField);
    if (!(
      field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement
    ))
      return;

    const value = field.value;
    const start = field.selectionStart ?? value.length;
    const end = field.selectionEnd ?? start;
    const updated = value.slice(0, start) + token + value.slice(end);
    setValue(activeField, updated, { shouldDirty: true, shouldValidate: true });
    field.focus();
    field.setSelectionRange(start + token.length, start + token.length);
  }

  function formatBody(option: FormattingOption) {
    const field = form.current?.elements.namedItem("body");
    if (!(field instanceof HTMLTextAreaElement)) return;

    const { value, selectionStart, selectionEnd } = field;
    let start = selectionStart;
    let end = selectionEnd;
    const selection = value.slice(start, end);
    let replacement: string;
    let selectionOffset: number;
    let selectionLength: number;

    switch (option.type) {
      case "inline": {
        const text = selection || option.placeholder;
        replacement = option.marker + text + option.marker;
        selectionOffset = option.marker.length;
        selectionLength = text.length;
        break;
      }
      case "line": {
        start = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
        const nextLine = value.indexOf("\n", Math.max(start, end - 1));
        end = nextLine === -1 ? value.length : nextLine;
        const lines = (value.slice(start, end) || option.placeholder).split(
          "\n",
        );
        replacement = lines
          .map((line) => (line ? option.marker + line : line))
          .join("\n");
        selectionOffset = option.marker.length;
        selectionLength = lines.length === 1 ? lines[0].length : 0;
        break;
      }
      case "link": {
        const label = (selection || "Link text")
          .replace(/[\\\[\]]/g, "\\$&")
          .replace(/\s+/g, " ");
        const url = "https://example.com";
        replacement = `[${label}](${url})`;
        selectionOffset = label.length + 3;
        selectionLength = url.length;
        break;
      }
    }

    const updated = value.slice(0, start) + replacement + value.slice(end);
    setValue("bodyFormat", "markdown", { shouldDirty: true });
    setValue("body", updated, { shouldDirty: true, shouldValidate: true });
    field.focus();
    field.setSelectionRange(
      start + selectionOffset,
      start + selectionOffset + selectionLength,
    );
  }

  return (
    <form
      ref={form}
      className="space-y-6 pb-12"
      noValidate
      onSubmit={handleSubmit((values) => {
        if (!mutation.isPending) mutation.mutate(values);
      })}
    >
      <header className="bg-card flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-primary text-primary-foreground shrink-0 rounded-xl p-3">
            <MessageSquare className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Message Settings
          </h1>
        </div>
        <Button type="submit" disabled={!isDirty || mutation.isPending}>
          {mutation.isPending ? <Loader2 className="animate-spin" /> : <Save />}
          {mutation.isPending ? "Saving…" : "Save Message Settings"}
        </Button>
      </header>

      <Card className="border-border/70 shadow-sm">
        <CardHeader>
          <CardTitle>Mushak 6.6 supplier email</CardTitle>
          <CardDescription>
            Edit the subject and message sent with the certificate PDF.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <fieldset disabled={mutation.isPending} className="space-y-5">
            <Field data-invalid={!!errors.subject}>
              <FieldLabel htmlFor="mushak-email-subject">Subject</FieldLabel>
              <Input
                id="mushak-email-subject"
                aria-invalid={!!errors.subject}
                aria-describedby={
                  errors.subject ? "mushak-subject-error" : undefined
                }
                onFocus={() => setActiveField("subject")}
                {...register("subject")}
              />
              <FieldError id="mushak-subject-error" errors={[errors.subject]} />
            </Field>
            <Field data-invalid={!!errors.body}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <FieldLabel htmlFor="mushak-email-body">Message</FieldLabel>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  aria-expanded={showPreview}
                  aria-controls="mushak-email-preview"
                  onClick={() => setShowPreview((open) => !open)}
                >
                  {showPreview ? "Hide preview" : "Preview email"}
                </Button>
              </div>
              <div
                role="group"
                aria-label="Message formatting"
                className="flex flex-wrap gap-1 rounded-md border p-1"
              >
                {formattingOptions.map((option) => (
                  <Button
                    key={option.label}
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => formatBody(option)}
                  >
                    <option.icon aria-hidden="true" />
                    {option.label}
                  </Button>
                ))}
              </div>
              <Textarea
                id="mushak-email-body"
                rows={9}
                aria-invalid={!!errors.body}
                aria-describedby={errors.body ? "mushak-body-error" : undefined}
                onFocus={() => setActiveField("body")}
                {...register("body")}
              />
              <FieldError id="mushak-body-error" errors={[errors.body]} />
            </Field>
            <section
              id="mushak-email-preview"
              hidden={!preview}
              className="overflow-hidden rounded-md border"
            >
              {preview && (
                <>
                  <div className="bg-muted/50 space-y-1 border-b p-4">
                    <h2 className="text-sm font-medium">Email preview</h2>
                    <p className="text-muted-foreground text-xs">
                      Sample supplier and company details are shown.
                    </p>
                  </div>
                  <div className="space-y-3 p-4">
                    <p className="text-sm font-semibold wrap-break-word">
                      {preview.subject}
                    </p>
                    <div
                      className="[&_a]:text-primary text-sm wrap-break-word [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-2 [&_ul]:list-disc [&_ul]:pl-6"
                      dangerouslySetInnerHTML={{ __html: preview.html }}
                    />
                  </div>
                </>
              )}
            </section>
            <div className="space-y-2">
              <h2 className="text-sm font-medium">Insert a token</h2>
              <p className="text-muted-foreground text-sm">
                Tokens insert into the{" "}
                {activeField === "subject" ? "subject" : "message"}. Each token
                is replaced with its value when the email is sent.
              </p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(mushakEmailTokens).map(([key, label]) => (
                  <Button
                    key={key}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => insertToken(`{{${key}}}`)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          </fieldset>
        </CardContent>
      </Card>
    </form>
  );
}

export default function MessageSettingsForm() {
  const { user } = useAuth();
  const isAdmin = user?.type === "admin";
  const settings = useQuery({
    queryKey,
    queryFn: fetchMessageSettings,
    enabled: isAdmin,
  });

  if (!isAdmin) {
    return (
      <Card>
        <CardContent className="p-5">
          <p role="alert">Only administrators can manage message settings.</p>
        </CardContent>
      </Card>
    );
  }
  if (settings.isPending) {
    return (
      <div role="status" className="flex items-center gap-2 p-5">
        <Loader2 className="size-5 animate-spin" /> Loading message settings…
      </div>
    );
  }
  if (!settings.data) {
    return (
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-5">
          <p role="alert">Could not load message settings.</p>
          <Button variant="outline" onClick={() => void settings.refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }
  return <TemplateEditor template={settings.data} />;
}
