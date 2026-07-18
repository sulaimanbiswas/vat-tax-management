"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Eye, EyeClosed, Loader, LockKeyhole, LogIn, User } from "lucide-react";
import { loginZodSchema } from "@/modules/auth/auth.validation";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { useAuth } from "@/context/auth-context";

const LoginForm = () => {
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const { login, loading } = useAuth();
    const form = useForm({
        defaultValues: {
            identifier: "superadmin@example.com",
            password: "password",
        },
        validators: {
            onSubmit: loginZodSchema,
        },
        onSubmit: async ({ value }) => {
            await login({
                identifier: value.identifier,
                password: value.password,
            });
        },
    });

    return (
        <form
            id="login-form"
            onSubmit={(e) => {
                e.preventDefault();
                e.stopPropagation();
                form.handleSubmit();
            }}
        >
            <FieldGroup>
                <form.Field name="identifier">
                    {(field) => {
                        const isInvalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;

                        return (
                            <Field data-invalid={isInvalid}>
                                <FieldLabel htmlFor={field.name}>Email or Username</FieldLabel>
                                <InputGroup className={cn(
                                    "has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1",
                                    isInvalid && "border-destructive focus-within:ring-destructive"
                                )}>
                                    <InputGroupInput
                                        id={field.name}
                                        name={field.name}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="Email or Username"
                                        type="text"
                                        aria-invalid={isInvalid}
                                        autoComplete="off"
                                    />
                                    <InputGroupAddon align="inline-start">
                                        <User size={16} />
                                    </InputGroupAddon>
                                </InputGroup>
                                {isInvalid && (
                                    <FieldError errors={field.state.meta.errors} />
                                )}
                            </Field>
                        );
                    }}
                </form.Field>

                <form.Field name="password">
                    {(field) => {
                        const isInvalid = field.state.meta.isTouched && field.state.meta.errors.length > 0;

                        return (
                            <Field data-invalid={isInvalid}>
                                <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                                <InputGroup className={cn(
                                    "has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1",
                                    isInvalid && "border-destructive focus-within:ring-destructive"
                                )}>
                                    <InputGroupInput
                                        id={field.name}
                                        name={field.name}
                                        value={field.state.value}
                                        onBlur={field.handleBlur}
                                        onChange={(e) => field.handleChange(e.target.value)}
                                        placeholder="••••••••"
                                        type={showPassword ? "text" : "password"}
                                        aria-invalid={isInvalid}
                                    />
                                    <InputGroupAddon align="inline-start">
                                        <LockKeyhole />
                                    </InputGroupAddon>
                                    <InputGroupAddon align="inline-end">
                                        {showPassword ? (
                                            <EyeClosed size={16} className="cursor-pointer" onClick={() => setShowPassword(!showPassword)} />
                                        ) : (
                                            <Eye size={16} className="cursor-pointer" onClick={() => setShowPassword(!showPassword)} />
                                        )}
                                    </InputGroupAddon>
                                </InputGroup>
                                {isInvalid && (
                                    <FieldError errors={field.state.meta.errors} />
                                )}
                            </Field>
                        );
                    }}
                </form.Field>

                <Field orientation="horizontal">
                    <Button type="submit" form="login-form" variant="default" className="w-full" disabled={loading}>
                        {loading ? <>
                            <Loader className="animate-spin" />
                            <span>Submitting...</span>
                        </> :
                            <>
                                <LogIn />
                                <span>Login</span>
                            </>
                        }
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