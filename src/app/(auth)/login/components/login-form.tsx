"use client";

import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Eye, EyeClosed, Loader, LockKeyhole, LogIn, User } from "lucide-react";
import { loginZodSchema } from "@/modules/auth/auth.validation";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [verificationRequired, setVerificationRequired] = useState(false);
  const { login, loading } = useAuth();

  const form = useForm<z.infer<typeof loginZodSchema>>({
    resolver: zodResolver(loginZodSchema),
    defaultValues: {
      identifier: "",
      password: "",
    },
    mode: "all",
  });

  const onSubmit = async (payload: z.infer<typeof loginZodSchema>) => {
    if (await login(payload)) setVerificationRequired(true);
  };

  return (
    <form id="login-form" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="gap-6">
        <Controller
          name="identifier"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2.5">
              <FieldLabel
                htmlFor="identifier"
                className="text-[11px] font-semibold tracking-[0.06em] text-[#44534b] uppercase"
              >
                Email or username
              </FieldLabel>
              <InputGroup
                className={cn(
                  "data-invalid:**:data-[slot=input-group-control]:ring-destructive h-12 rounded-none border-[#122019]/18 bg-white/45 transition-all has-[[data-slot=input-group-control]:focus-visible]:border-[#168d62] has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-[#168d62]/15",
                  fieldState.invalid &&
                    "border-destructive focus-within:ring-destructive",
                )}
              >
                <InputGroupInput
                  {...field}
                  placeholder="Enter your email or username"
                  type="text"
                  id="identifier"
                  autoComplete="username"
                  className="px-2 text-[14px] placeholder:text-[#87918b]"
                />
                <InputGroupAddon
                  align="inline-start"
                  className="ps-4 text-[#728078]"
                >
                  <User className="size-4" />
                </InputGroupAddon>
              </InputGroup>
              <FieldError errors={[fieldState.error]} className="text-xs" />
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2.5">
              <div className="flex items-center justify-between gap-4">
                <FieldLabel
                  htmlFor="password"
                  className="text-[11px] font-semibold tracking-[0.06em] text-[#44534b] uppercase"
                >
                  Password
                </FieldLabel>
                <span className="text-[10px] text-[#7a867f]">
                  Use your assigned credentials
                </span>
              </div>
              <InputGroup
                className={cn(
                  "data-invalid:**:data-[slot=input-group-control]:ring-destructive h-12 rounded-none border-[#122019]/18 bg-white/45 transition-all has-[[data-slot=input-group-control]:focus-visible]:border-[#168d62] has-[[data-slot=input-group-control]:focus-visible]:ring-2 has-[[data-slot=input-group-control]:focus-visible]:ring-[#168d62]/15",
                  fieldState.invalid &&
                    "border-destructive focus-within:ring-destructive",
                )}
              >
                <InputGroupInput
                  {...field}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  id="password"
                  autoComplete="current-password"
                  className="px-2 text-[14px] placeholder:text-[#87918b]"
                />
                <InputGroupAddon
                  align="inline-start"
                  className="ps-4 text-[#728078]"
                >
                  <LockKeyhole className="size-4" />
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="rounded-none text-[#65736b] hover:bg-[#168d62]/8 hover:text-[#168d62]"
                  >
                    {showPassword ? <EyeClosed /> : <Eye />}
                  </Button>
                </InputGroupAddon>
              </InputGroup>
              <FieldError errors={[fieldState.error]} className="text-xs" />
            </Field>
          )}
        />

        {verificationRequired && (
          <Field>
            <FieldLabel htmlFor="login-code">Administrator sign-in code</FieldLabel>
            <Input id="login-code" inputMode="numeric" autoComplete="one-time-code"
              maxLength={6} autoFocus required {...form.register("code")} />
            <FieldError errors={[form.formState.errors.code]} />
            <Button variant="ghost" type="button" disabled={loading} onClick={() => {
              form.unregister("code");
              setVerificationRequired(false);
            }}>Start over</Button>
          </Field>
        )}
        <Field orientation="horizontal" className="pt-1">
          <Button
            type="submit"
            form="login-form"
            variant="default"
            className="group h-12 w-full rounded-none bg-[#122019] text-[13px] font-semibold text-white shadow-[0_12px_30px_rgba(18,32,25,0.14)] hover:bg-[#1d4e3b]"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>Enter secure workspace</span>
                <LogIn className="ml-2 transition-transform group-hover:translate-x-0.5" />
              </>
            )}
          </Button>
        </Field>
      </FieldGroup>

      <div className="mt-5 flex items-center justify-center gap-2 text-[10px] tracking-[0.04em] text-[#7a867f] uppercase">
        <LockKeyhole className="size-3" />
        Your session is protected
      </div>
    </form>
  );
};

export default LoginForm;
