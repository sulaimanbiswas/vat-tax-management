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
  FieldGroup,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const { login, loading } = useAuth();

  const form = useForm<z.infer<typeof loginZodSchema>>({
    resolver: zodResolver(loginZodSchema),
    defaultValues: {
      identifier: "superadmin@example.com",
      password: "password",
    },
    mode: "all",
  });


  const onSubmit = async (data: z.infer<typeof loginZodSchema>) => {
    await login(data);
  };

  return (
    <form
      id="login-form"
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <FieldGroup>
        <Controller
          name="identifier"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="identifier">Email or Username</FieldLabel>
              <InputGroup
                className={cn(
                  "has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1",
                  fieldState.invalid &&
                  "border-destructive focus-within:ring-destructive",
                )}
              >
                <InputGroupInput
                  {...field}
                  placeholder="Enter your email or username"
                  type="text"
                  id="identifier"
                />
                <InputGroupAddon align="inline-start">
                  <User />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Controller
          name="password"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="password">Password</FieldLabel>
              <InputGroup
                className={cn(
                  "has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1",
                  fieldState.invalid &&
                  "border-destructive focus-within:ring-destructive",
                )}
              >
                <InputGroupInput
                  {...field}
                  placeholder="Enter your password"
                  type={showPassword ? "text" : "password"}
                  id="password"
                />
                <InputGroupAddon align="inline-start">
                  <LockKeyhole />
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                  <Button
                    variant="ghost"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeClosed /> : <Eye />}
                  </Button>
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && (
                <FieldError>{fieldState.error.message}</FieldError>
              )}
            </Field>
          )}
        />

        <Field orientation="horizontal">
          <Button
            type="submit"
            form="login-form"
            variant="default"
            className="w-full"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader className="animate-spin" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <LogIn />
                <span>Login</span>
              </>
            )}
          </Button>
        </Field>
      </FieldGroup>

      {/* forgot password link */}
      <div className="mt-4 text-sm text-muted-foreground text-center">
        <a href="/forgot-password" className="text-primary hover:underline">
          Forgot your password?
        </a>
      </div>
    </form>
  );
};

export default LoginForm;
