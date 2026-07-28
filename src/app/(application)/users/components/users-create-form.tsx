"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { createUserZodSchema } from "@/modules/user/user.validation";
import { fetchRoles } from "@/services/role.service";
import { createUser } from "@/services/user.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Loader, LockKeyhole, Mail, User, X } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const UsersCreateForm = () => {
    const queryClient = useQueryClient();
    const router = useRouter();
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const form = useForm<z.infer<typeof createUserZodSchema>>({
        resolver: zodResolver(createUserZodSchema),
        mode: "all",
        defaultValues: {
            name: "",
            email: "",
            phone: "",
            role: "",
            type: "staff",
            password: "",
            confirmPassword: "",
            gender: "male",
            bloodGroup: undefined,
            address: "",
            profileImage: "",
            joinDate: "",
            designation: "",
            degrees: [],
            registrationNo: "",
            experienceYears: undefined,
            consultationFee: undefined,
        },
    });

    const { mutate: submitUser, isPending } = useMutation({
        mutationFn: createUser,
        onSuccess: (data) => {
            toast.success(data?.message || "User created successfully", {
                description: "User has been created successfully.",
            });
            queryClient.invalidateQueries({ queryKey: ["users"] });

            router.push("/users");
            form.reset();
        },

        onError: (error: any) => {
            toast.error(error?.message || "Failed to create user", {
                description: "An error occurred while creating the user.",
            });
        },
    });

    const onSubmit = async (data: z.infer<typeof createUserZodSchema>) => {
        const payload = {
            ...data,
        };
        submitUser(payload);
    };

    const { data: roles, isLoading } = useQuery({
        queryKey: ["role"],
        queryFn: () => fetchRoles({ limit: 100, page: 1 }),
    });

    return (
        <form id="users-create-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field className="col-span-full">
                    <FieldLabel className="text-lg font-semibold">
                        Personal Information
                    </FieldLabel>
                </Field>
                <Controller
                    name="name"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="name">Name</FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    id="name"
                                    placeholder="Enter name"
                                    {...field}
                                    aria-invalid={fieldState.invalid}
                                />
                                <InputGroupAddon>
                                    <User />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    )}
                />

                <Controller
                    name="email"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="email">Email</FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    id="email"
                                    placeholder="Enter email"
                                    {...field}
                                    aria-invalid={fieldState.invalid}
                                />
                                <InputGroupAddon>
                                    <Mail />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    )}
                />

                <Controller
                    name="phone"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="phone">Phone</FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    id="phone"
                                    placeholder="Enter phone number"
                                    {...field}
                                    aria-invalid={fieldState.invalid}
                                />
                                <InputGroupAddon>
                                    <Mail />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    )}
                />
                <Controller
                    name="gender"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="gender">Gender</FieldLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger
                                    id="gender"
                                    className={
                                        fieldState.invalid
                                            ? "border-destructive focus:ring-destructive"
                                            : ""
                                    }
                                >
                                    <SelectValue
                                        placeholder={
                                            isLoading ? "Loading genders..." : "Select Gender"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value={"male"}>Male</SelectItem>
                                        <SelectItem value={"female"}>Female</SelectItem>
                                        <SelectItem value={"other"}>Other</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>
                    )}
                />

                <Controller
                    name="bloodGroup"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="bloodGroup">Blood Group</FieldLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger
                                    id="bloodGroup"
                                    className={
                                        fieldState.invalid
                                            ? "border-destructive focus:ring-destructive"
                                            : ""
                                    }
                                >
                                    <SelectValue
                                        placeholder="Loading blood groups..."
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value={"A+"}>A+</SelectItem>
                                        <SelectItem value={"A-"}>A-</SelectItem>
                                        <SelectItem value={"B+"}>B+</SelectItem>
                                        <SelectItem value={"B-"}>B-</SelectItem>
                                        <SelectItem value={"AB+"}>AB+</SelectItem>
                                        <SelectItem value={"AB-"}>AB-</SelectItem>
                                        <SelectItem value={"O+"}>O+</SelectItem>
                                        <SelectItem value={"O-"}>O-</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>
                    )}
                />
                <Field className="col-span-full">
                    <Controller
                        name="address"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="address">Address</FieldLabel>
                                <Textarea
                                    {...field}
                                    id="address"
                                    placeholder="Enter address"
                                    className="focus-visible:ring-primary h-auto max-h-24 min-h-20 resize-none focus-visible:ring-1"
                                />
                            </Field>
                        )}
                    />
                </Field>

                <Separator className="col-span-full my-3" />
                <Field className="col-span-full">
                    <FieldLabel className="text-lg font-semibold">
                        Security Information
                    </FieldLabel>
                </Field>

                <Controller
                    name="role"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="role">Role</FieldLabel>
                            <Select
                                onValueChange={field.onChange}
                                value={field.value}
                                disabled={isLoading}
                            >
                                <SelectTrigger
                                    id="role"
                                    className={
                                        fieldState.invalid
                                            ? "border-destructive focus:ring-destructive"
                                            : ""
                                    }
                                >
                                    <SelectValue
                                        placeholder={isLoading ? "Loading roles..." : "Select Role"}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        {roles?.data?.map((role: any) => (
                                            <SelectItem key={role._id} value={String(role._id)}>
                                                {role.name}
                                            </SelectItem>
                                        ))}
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>
                    )}
                />

                <Controller
                    name="type"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="type">User Type</FieldLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                                <SelectTrigger
                                    id="type"
                                    className={
                                        fieldState.invalid
                                            ? "border-destructive focus:ring-destructive"
                                            : ""
                                    }
                                >
                                    <SelectValue
                                        placeholder={
                                            isLoading ? "Loading types..." : "Select User Type"
                                        }
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectGroup>
                                        <SelectItem value={"admin"}>Admin</SelectItem>
                                        <SelectItem value={"doctor"}>Doctor</SelectItem>
                                        <SelectItem value={"staff"}>Staff</SelectItem>
                                    </SelectGroup>
                                </SelectContent>
                            </Select>
                        </Field>
                    )}
                />

                <Controller
                    name="password"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="password">Password</FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    id="password"
                                    placeholder="Enter password"
                                    type={showPassword ? "text" : "password"}
                                    {...field}
                                    aria-invalid={fieldState.invalid}
                                />
                                <InputGroupAddon>
                                    <LockKeyhole />
                                </InputGroupAddon>
                                <InputGroupAddon
                                    align={"inline-end"}
                                    className="cursor-pointer"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <Eye />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    )}
                />

                <Controller
                    name="confirmPassword"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="confirmPassword">
                                Confirm Password
                            </FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    id="confirmPassword"
                                    placeholder="Confirm password"
                                    {...field}
                                    type={showPassword ? "text" : "password"}
                                    aria-invalid={fieldState.invalid}
                                />
                                <InputGroupAddon>
                                    <LockKeyhole />
                                </InputGroupAddon>
                                <InputGroupAddon
                                    align={"inline-end"}
                                    className="cursor-pointer"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    <Eye />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    )}
                />
                <Separator className="col-span-full my-3" />
                <Field className="col-span-full flex w-full flex-col justify-start gap-2 sm:flex-row">
                    <Button type="submit" className="w-full md:w-auto">
                        {isPending ? (
                            <>
                                <Loader className="animate-spin" />
                                Creating...
                            </>
                        ) : (
                            <>
                                <User className="h-4 w-4" />
                                Create User
                            </>
                        )}
                    </Button>
                    <Button
                        type="button"
                        className="w-full md:w-auto"
                        variant="outline"
                        onClick={() => {
                            form.reset();
                            router.push("/users");
                        }}
                    >
                        <X /> Cancel
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    );
};

export default UsersCreateForm;
