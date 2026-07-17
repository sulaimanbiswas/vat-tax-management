"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { AtSignIcon, LockIcon } from "lucide-react";
import { loginZodSchema } from "@/modules/auth/auth.validation";
import { toast } from "sonner";
import { Field, FieldGroup, FieldLabel, FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const LoginForm = () => {
    const form = useForm({
        defaultValues: {
            identifier: "",
            password: "",
        },
        validators: {
            onSubmit: loginZodSchema,
        },
        onSubmit: async ({ value }) => {
            toast.success("Login submitted successfully", {
                description: value.identifier,
                position: "bottom-right",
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
                                        <AtSignIcon size={16} />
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
                                        type="password"
                                        aria-invalid={isInvalid}
                                    />
                                    <InputGroupAddon align="inline-start">
                                        <LockIcon size={16} />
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
                    <Button type="submit" form="login-form" variant="default" className="w-full">
                        Submit
                    </Button>
                </Field>
            </FieldGroup>

        </form>
    );
};

export default LoginForm;