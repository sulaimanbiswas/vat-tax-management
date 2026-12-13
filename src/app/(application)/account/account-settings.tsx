"use client";

import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { isAxiosError } from "axios";
import { useQueryClient } from "@tanstack/react-query";
import {
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import api from "@/config/axios";
import { useAuth } from "@/context/auth-context";
import type { IUser } from "@/interface/auth";
import {
  profileSchema,
  changePasswordSchema,
} from "@/modules/auth/account.validation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function errorMessage(error: unknown) {
  return isAxiosError(error)
    ? error.response?.data?.message ||
        "Unable to save changes. Please try again."
    : "Unable to save changes. Please try again.";
}

function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p id={id} role="alert" className="text-destructive text-xs">
      {message}
    </p>
  ) : null;
}

function ProfileForm({ user }: { user: IUser }) {
  const queryClient = useQueryClient();
  const [error, setError] = useState("");
  const [pendingEmail, setPendingEmail] = useState("");
  const form = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    shouldUnregister: true,
    defaultValues: {
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address || "",
    },
  });
  const { errors, isSubmitting, isDirty } = form.formState;
  const requestedEmail = useWatch({
    control: form.control,
    name: "email",
    defaultValue: user.email,
  })
    .trim()
    .toLowerCase();
  const changingEmail = requestedEmail !== user.email.toLowerCase();
  const save = form.handleSubmit(async (values) => {
    setError("");
    try {
      const response = await api.patch("/auth/me", {
        name: values.name,
        email: values.email,
        phone: values.phone,
        address: values.address,
        ...(changingEmail
          ? {
              currentPassword: values.currentPassword,
              verificationCode:
                pendingEmail === values.email
                  ? values.verificationCode
                  : undefined,
              currentEmailCode:
                pendingEmail === values.email
                  ? values.currentEmailCode
                  : undefined,
            }
          : {}),
      });
      if (response.status === 202) {
        setPendingEmail(values.email);
        toast.info(response.data.message);
        return;
      }
      if (changingEmail) {
        queryClient.clear();
        window.location.assign("/login");
        return;
      }
      queryClient.setQueryData(["authUser"], response.data.data);
      form.reset(values);
      toast.success("Profile updated successfully");
    } catch (error) {
      setError(errorMessage(error));
    }
  });
  return (
    <Card id="profile" className="scroll-mt-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserRound className="text-primary size-4" />
          Personal information
        </CardTitle>
        <CardDescription>Keep your contact details up to date.</CardDescription>
      </CardHeader>
      <form onSubmit={save} noValidate>
        <CardContent className="space-y-5">
          <fieldset
            disabled={isSubmitting}
            className="grid gap-5 sm:grid-cols-2"
          >
            {(
              [
                ["name", "Full name", "text", "name"],
                ["email", "Email address", "email", "email"],
                ["phone", "Phone number", "tel", "tel"],
              ] as const
            ).map(([name, label, type, autoComplete]) => (
              <div key={name} className="space-y-2">
                <Label htmlFor={name}>
                  {label}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </Label>
                <Input
                  id={name}
                  type={type}
                  autoComplete={autoComplete}
                  required
                  className="h-10"
                  {...form.register(name)}
                  aria-invalid={!!errors[name]}
                  aria-describedby={errors[name] ? `${name}-error` : undefined}
                />
                <FieldError
                  id={`${name}-error`}
                  message={errors[name]?.message}
                />
              </div>
            ))}
            {changingEmail && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="email-current-password">
                    Current password
                  </Label>
                  <Input
                    id="email-current-password"
                    type="password"
                    autoComplete="current-password"
                    required
                    {...form.register("currentPassword", {
                      setValueAs: (value) => value || undefined,
                    })}
                  />
                  <FieldError
                    id="email-current-password-error"
                    message={errors.currentPassword?.message}
                  />
                </div>
                {pendingEmail === requestedEmail && (
                  <div className="space-y-2">
                    <Label htmlFor="email-verification-code">
                      Code sent to the new email address
                    </Label>
                    <Input
                      id="email-verification-code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      {...form.register("verificationCode", {
                        setValueAs: (value) => value || undefined,
                      })}
                    />
                    <FieldError
                      id="email-verification-code-error"
                      message={errors.verificationCode?.message}
                    />
                  </div>
                )}
                {user.type === "admin" && pendingEmail === requestedEmail && (
                  <div className="space-y-2">
                    <Label htmlFor="current-email-code">
                      Code sent to the current email address
                    </Label>
                    <Input
                      id="current-email-code"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      {...form.register("currentEmailCode", {
                        setValueAs: (value) => value || undefined,
                      })}
                    />
                    <FieldError
                      id="current-email-code-error"
                      message={errors.currentEmailCode?.message}
                    />
                  </div>
                )}
              </>
            )}
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={user.username}
                readOnly
                className="bg-muted h-10"
              />
              <p className="text-muted-foreground text-xs">
                Your username is managed by your administrator.
              </p>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="address">
                Address{" "}
                <span className="text-muted-foreground font-normal">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="address"
                autoComplete="street-address"
                rows={3}
                {...form.register("address")}
                aria-invalid={!!errors.address}
                aria-describedby={errors.address ? "address-error" : undefined}
              />
              <FieldError
                id="address-error"
                message={errors.address?.message}
              />
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
        </CardContent>
        <CardFooter className="flex flex-wrap justify-between gap-3">
          <p className="text-muted-foreground text-xs">
            {isDirty
              ? "You have unsaved changes."
              : "Your profile details are up to date."}
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={!isDirty || isSubmitting}
              onClick={() => {
                form.reset();
                setPendingEmail("");
                setError("");
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {isSubmitting ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const [visible, setVisible] = useState<Record<string, boolean>>({});
  const [error, setError] = useState("");
  const form = useForm<z.infer<typeof changePasswordSchema>>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  const save = form.handleSubmit(async (values) => {
    setError("");
    try {
      await api.post("/auth/me/password", values);
      form.reset();
      setVisible({});
      toast.success("Password changed successfully");
      window.location.assign("/login");
    } catch (error) {
      setError(errorMessage(error));
    }
  });
  return (
    <Card id="security" className="scroll-mt-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LockKeyhole className="text-primary size-4" />
          Password & security
        </CardTitle>
        <CardDescription>
          Protect your account with a strong, unique password.
        </CardDescription>
      </CardHeader>
      <form onSubmit={save} noValidate>
        <CardContent className="space-y-5">
          <div className="border-primary/20 bg-primary/5 flex gap-3 border p-4">
            <ShieldCheck className="text-primary mt-0.5 size-5 shrink-0" />
            <p className="text-muted-foreground text-sm">
              Use at least 15 characters. A mix of letters, numbers and symbols
              makes your password stronger.
            </p>
          </div>
          <fieldset
            disabled={isSubmitting}
            className="grid gap-5 sm:grid-cols-2"
          >
            {(
              [
                ["currentPassword", "Current password"],
                ["newPassword", "New password"],
                ["confirmPassword", "Confirm new password"],
              ] as const
            ).map(([name, label]) => (
              <div
                key={name}
                className={`space-y-2 ${name === "currentPassword" ? "sm:col-span-2" : ""}`}
              >
                <Label htmlFor={name}>{label}</Label>
                <div className="relative">
                  <Input
                    id={name}
                    type={visible[name] ? "text" : "password"}
                    autoComplete={
                      name === "currentPassword"
                        ? "current-password"
                        : "new-password"
                    }
                    required
                    className="h-10 pr-11"
                    {...form.register(name)}
                    aria-invalid={!!errors[name]}
                    aria-describedby={
                      errors[name] ? `${name}-error` : undefined
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute top-1 right-1"
                    aria-label={`${visible[name] ? "Hide" : "Show"} ${label.toLowerCase()}`}
                    aria-pressed={!!visible[name]}
                    onClick={() =>
                      setVisible((previous) => ({
                        ...previous,
                        [name]: !previous[name],
                      }))
                    }
                  >
                    {visible[name] ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </Button>
                </div>
                <FieldError
                  id={`${name}-error`}
                  message={errors[name]?.message}
                />
              </div>
            ))}
          </fieldset>
          {error && (
            <p role="alert" className="text-destructive text-sm">
              {error}
            </p>
          )}
        </CardContent>
        <CardFooter className="justify-end">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <LockKeyhole className="size-4" />
            )}
            {isSubmitting ? "Updating…" : "Update password"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export default function AccountSettings() {
  const { user, appLoading, checkAuth } = useAuth();
  if (appLoading)
    return (
      <div role="status" className="flex items-center gap-2 p-6">
        <Loader2 className="size-4 animate-spin" />
        Loading your profile…
      </div>
    );
  if (!user)
    return (
      <Card>
        <CardContent className="space-y-4">
          <p>Unable to load your profile.</p>
          <Button onClick={() => void checkAuth()}>Try again</Button>
        </CardContent>
      </Card>
    );
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="border-border border-b pb-5">
        <p className="text-primary mb-2 text-[10px] font-semibold tracking-[0.16em] uppercase">
          My account
        </p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Profile & account settings
        </h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Manage your personal information and keep your account secure.
        </p>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="space-y-4 lg:sticky lg:top-24">
          <Card>
            <div className="border-primary/10 bg-primary/10 h-16 border-b" />
            <CardContent className="space-y-5">
              <Avatar className="border-card -mt-12 size-20 rounded-none border-4">
                <AvatarImage src={user.profileImage} alt={user.name} />
                <AvatarFallback className="bg-primary text-primary-foreground rounded-none text-xl font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div>
                <h2 className="text-lg font-semibold wrap-break-word">
                  {user.name}
                </h2>
                <p className="text-muted-foreground mt-1 text-xs break-all">
                  {user.email}
                </p>
              </div>
              <dl className="space-y-3 border-t pt-4 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Role</dt>
                  <dd className="text-right font-medium">
                    {user.role?.name || user.type}
                  </dd>
                </div>
                {user.designation && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-muted-foreground">Designation</dt>
                    <dd className="text-right">{user.designation}</dd>
                  </div>
                )}
                <div className="flex justify-between gap-3">
                  <dt className="text-muted-foreground">Status</dt>
                  <dd className="text-primary flex items-center gap-1.5 font-medium">
                    <span className="bg-primary size-1.5 rounded-full" />
                    Active
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <nav aria-label="Account sections" className="grid gap-1">
            <Button asChild variant="ghost" className="justify-start">
              <a href="#profile">
                <UserRound className="size-4" />
                Personal information
              </a>
            </Button>
            <Button asChild variant="ghost" className="justify-start">
              <a href="#security">
                <LockKeyhole className="size-4" />
                Password & security
              </a>
            </Button>
          </nav>
          <p className="text-muted-foreground px-3 text-xs leading-relaxed">
            Your role and workspace permissions are managed by your
            administrator.
          </p>
        </aside>
        <div className="min-w-0 space-y-6">
          <ProfileForm key={user._id} user={user} />
          <PasswordForm />
        </div>
      </div>
    </div>
  );
}
