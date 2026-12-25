"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { Loader2, Mail, Save, Server } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/context/auth-context";
import {
  smtpSettingsSchema,
  type SmtpSettingsPayload,
  type SmtpSettingsView,
} from "@/modules/smtp-settings/smtp-settings.validation";
import {
  fetchSmtpSettings,
  updateSmtpSettings,
} from "@/services/smtp-settings.service";

const queryKey = ["smtp-settings"];
const toFormValues = ({
  enabled,
  host,
  port,
  secure,
  username,
  fromName,
  fromAddress,
}: SmtpSettingsView) => ({
  enabled,
  host,
  port,
  secure,
  username,
  fromName,
  fromAddress,
  password: "",
});

const fields = [
  {
    name: "host",
    label: "SMTP host",
    type: "text",
    placeholder: "smtp.provider.com",
  },
  { name: "port", label: "Port", type: "number", placeholder: "587" },
  { name: "username", label: "SMTP username", type: "text" },
  { name: "password", label: "SMTP password", type: "password" },
  { name: "fromName", label: "Sender name", type: "text" },
  { name: "fromAddress", label: "Sender email", type: "email" },
] as const;

function SmtpForm() {
  const queryClient = useQueryClient();
  const settings = useQuery({ queryKey, queryFn: fetchSmtpSettings });
  const {
    register,
    control,
    reset,
    handleSubmit,
    formState: { errors, isDirty, dirtyFields },
  } = useForm<SmtpSettingsPayload>({
    resolver: zodResolver(smtpSettingsSchema),
    defaultValues: {
      enabled: false,
      host: "",
      port: 587,
      secure: false,
      username: "",
      password: "",
      fromName: "",
      fromAddress: "",
    },
  });

  useEffect(() => {
    if (settings.data)
      reset(toFormValues(settings.data), { keepDirtyValues: true });
  }, [settings.data, reset]);

  const mutation = useMutation({
    mutationFn: updateSmtpSettings,
    onSuccess: async (saved) => {
      await queryClient.cancelQueries({ queryKey });
      reset(toFormValues(saved));
      queryClient.setQueryData(queryKey, saved);
      toast.success("SMTP settings saved");
    },
    onError: (error) =>
      toast.error(
        isAxiosError(error)
          ? error.response?.data?.message || "Could not save SMTP settings."
          : "Could not save SMTP settings.",
      ),
  });

  if (settings.isPending) {
    return (
      <div role="status" className="flex items-center gap-2 p-5">
        <Loader2 className="size-5 animate-spin" /> Loading SMTP settings…
      </div>
    );
  }
  if (!settings.data) {
    return (
      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 p-5">
          <p role="alert">Could not load SMTP settings.</p>
          <Button variant="outline" onClick={() => void settings.refetch()}>
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  const { source, adminLoginOtpEnabled, hasPassword } = settings.data;
  return (
    <form
      className="space-y-6 pb-12"
      noValidate
      onSubmit={handleSubmit((values) => {
        if (!mutation.isPending) mutation.mutate(values);
      })}
    >
      <header className="bg-card flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="bg-primary text-primary-foreground shrink-0 rounded-xl p-3">
            <Mail className="size-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              SMTP Settings
            </h1>
            <p className="text-muted-foreground mt-1 text-sm">
              Configure outgoing email for certificates, notifications and
              account verification.
            </p>
          </div>
        </div>
        <Button
          type="submit"
          disabled={
            mutation.isPending || (!isDirty && !Object.keys(dirtyFields).length)
          }
        >
          {mutation.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          {mutation.isPending ? "Saving…" : "Save SMTP Settings"}
        </Button>
      </header>

      <Card className="border-border/70 shadow-sm">
        <CardContent className="flex items-center justify-between gap-4 py-5">
          <div>
            <FieldLabel htmlFor="smtp-enabled">
              Enable outgoing email
            </FieldLabel>
            <p
              id="smtp-enabled-hint"
              className="text-muted-foreground mt-1 text-sm"
            >
              {adminLoginOtpEnabled
                ? "Administrator sign-in codes require SMTP. The connection is verified when you save."
                : "Turning this off pauses certificate emails, notifications and account verification emails."}
            </p>
          </div>
          <Controller
            name="enabled"
            control={control}
            render={({ field }) => (
              <Switch
                id="smtp-enabled"
                aria-describedby="smtp-enabled-hint"
                checked={field.value}
                disabled={
                  mutation.isPending || (adminLoginOtpEnabled && field.value)
                }
                onCheckedChange={field.onChange}
              />
            )}
          />
        </CardContent>
      </Card>

      <Card className="border-border/70 shadow-sm">
        <CardHeader className="bg-muted/25 border-b">
          <div className="flex items-start gap-3">
            <div className="bg-primary/10 text-primary shrink-0 rounded-lg p-2">
              <Server className="size-5" aria-hidden="true" />
            </div>
            <div>
              <CardTitle className="text-base">
                Mail server and sender
              </CardTitle>
              <CardDescription className="mt-1">
                {source === "environment"
                  ? "Currently using environment settings. Saving applies the configuration on this page."
                  : "Changes apply to new outgoing emails after saving."}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <fieldset
            disabled={mutation.isPending}
            className="grid min-w-0 gap-5 py-5 sm:grid-cols-2"
          >
            {fields.map(({ name, label, type, ...rest }) => (
              <Field key={name} data-invalid={Boolean(errors[name])}>
                <FieldLabel htmlFor={`smtp-${name}`}>{label}</FieldLabel>
                <Input
                  id={`smtp-${name}`}
                  type={type}
                  autoComplete={name === "password" ? "new-password" : "off"}
                  aria-invalid={Boolean(errors[name])}
                  placeholder={
                    name === "password" && hasPassword
                      ? "Password saved"
                      : "placeholder" in rest
                        ? rest.placeholder
                        : undefined
                  }
                  {...register(name, { valueAsNumber: name === "port" })}
                />
                {name === "password" && hasPassword && (
                  <p className="text-muted-foreground text-xs">
                    Leave blank to keep the password for this server and
                    username.
                  </p>
                )}
                <FieldError errors={[errors[name]]} />
              </Field>
            ))}
            <Field>
              <FieldLabel htmlFor="smtp-encryption">Encryption</FieldLabel>
              <Controller
                name="secure"
                control={control}
                render={({ field }) => (
                  <Select
                    disabled={mutation.isPending}
                    value={field.value ? "tls" : "starttls"}
                    onValueChange={(value) => field.onChange(value === "tls")}
                  >
                    <SelectTrigger id="smtp-encryption" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="starttls">STARTTLS</SelectItem>
                      <SelectItem value="tls">Implicit TLS</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </Field>
          </fieldset>
        </CardContent>
      </Card>
    </form>
  );
}

export default function SmtpSettingsForm() {
  const { user } = useAuth();
  if (user?.type !== "admin") {
    return (
      <Card>
        <CardContent className="p-5">
          <p role="alert">Only administrators can manage SMTP settings.</p>
        </CardContent>
      </Card>
    );
  }
  return <SmtpForm />;
}
