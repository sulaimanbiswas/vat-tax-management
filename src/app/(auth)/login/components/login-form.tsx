"use client";

import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  ArrowRight,
  Eye,
  EyeClosed,
  Loader,
  LockKeyhole,
  User,
} from "lucide-react";
import { loginZodSchema } from "@/modules/auth/auth.validation";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";

const inputGroupClass =
  "h-12 rounded-lg border-[#cbd7e5] bg-white dark:bg-white has-[[data-slot=input-group-control]:focus-visible]:border-[#0052a7] has-[[data-slot=input-group-control]:focus-visible]:ring-[#0052a7]/15";
const inputClass =
  "text-base text-[#132740] placeholder:text-[#65778c] sm:text-sm";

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
      <FieldGroup className="gap-5">
        <Controller
          name="identifier"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2.5">
              <FieldLabel htmlFor="identifier" className="font-semibold">
                Email or username
              </FieldLabel>
              <InputGroup className={inputGroupClass}>
                <InputGroupInput
                  {...field}
                  placeholder="Enter your email or username"
                  type="text"
                  id="identifier"
                  autoComplete="username"
                  autoCapitalize="none"
                  aria-invalid={fieldState.invalid}
                  aria-describedby={
                    fieldState.invalid ? "identifier-error" : undefined
                  }
                  className={inputClass}
                />
                <InputGroupAddon
                  align="inline-start"
                  className="ps-3.5 text-[#52657b]"
                >
                  <User className="size-4" />
                </InputGroupAddon>
              </InputGroup>
              <FieldError
                id="identifier-error"
                errors={[fieldState.error]}
                className="text-xs"
              />
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2.5">
              <FieldLabel htmlFor="password" className="font-semibold">
                Password
              </FieldLabel>
              <InputGroup className={inputGroupClass}>
                <InputGroupInput
                  {...field}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  id="password"
                  autoComplete="current-password"
                  aria-invalid={fieldState.invalid}
                  aria-describedby={
                    fieldState.invalid ? "password-error" : undefined
                  }
                  className={inputClass}
                />
                <InputGroupAddon
                  align="inline-start"
                  className="ps-3.5 text-[#52657b]"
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
                    className="size-9 rounded-md text-[#52657b] hover:bg-[#e7f0fc] hover:text-[#004aa5] dark:hover:bg-[#e7f0fc]"
                  >
                    {showPassword ? <EyeClosed /> : <Eye />}
                  </Button>
                </InputGroupAddon>
              </InputGroup>
              <FieldError
                id="password-error"
                errors={[fieldState.error]}
                className="text-xs"
              />
            </Field>
          )}
        />

        {verificationRequired && (
          <Field>
            <FieldLabel htmlFor="login-code" className="font-semibold">
              Administrator sign-in code
            </FieldLabel>
            <Input
              id="login-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              required
              aria-invalid={Boolean(form.formState.errors.code)}
              aria-describedby={
                form.formState.errors.code ? "login-code-error" : undefined
              }
              className="h-12 rounded-lg border-[#cbd7e5] bg-white text-[#132740] dark:bg-white"
              {...form.register("code")}
            />
            <FieldError
              id="login-code-error"
              errors={[form.formState.errors.code]}
            />
            <Button
              variant="ghost"
              type="button"
              disabled={loading}
              className="w-fit rounded-md text-[#004aa5] hover:bg-[#e7f0fc] hover:text-[#004aa5] dark:hover:bg-[#e7f0fc]"
              onClick={() => {
                form.unregister("code");
                setVerificationRequired(false);
              }}
            >
              Start over
            </Button>
          </Field>
        )}
        <Field orientation="horizontal" className="pt-1">
          <Button
            type="submit"
            form="login-form"
            variant="default"
            className="h-12 w-full gap-2 rounded-lg bg-[#004aa5] text-sm font-semibold text-white shadow-[0_8px_18px_rgba(0,74,165,0.16)] hover:bg-[#063a7a] dark:bg-[#004aa5] dark:text-white dark:hover:bg-[#063a7a]"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader
                  className="motion-safe:animate-spin"
                  aria-hidden="true"
                />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <span>
                  {verificationRequired ? "Verify and sign in" : "Sign in"}
                </span>
                <ArrowRight aria-hidden="true" />
              </>
            )}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
};

export default LoginForm;
