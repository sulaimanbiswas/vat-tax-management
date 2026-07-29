"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { createRoleZodSchema } from "@/modules/role/role.validation";
import { fetchPermissions } from "@/services/permission.service";
import { fetchRoleById, updateRole } from "@/services/role.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Layers, Loader, ShieldCog, X } from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const RolesEditForm = ({ roleId }: { roleId: string }) => {
    const queryClient = useQueryClient();
    const router = useRouter();

    const { data: role, isLoading: isRoleLoading } = useQuery({
        queryKey: ["roleById", roleId],
        queryFn: () => fetchRoleById(roleId),
        enabled: !!roleId,
    });

    const { data: permissions, isLoading: isPermissionsLoading } = useQuery({
        queryKey: ["permissions"],
        queryFn: () => fetchPermissions(),
    });

    const form = useForm<z.infer<typeof createRoleZodSchema>>({
        resolver: zodResolver(createRoleZodSchema),
        mode: "all",
        defaultValues: {
            name: "",
            description: "",
            permissions: [],
            isDefault: false,
            level: 0,
        },
    });

    useEffect(() => {
        const roleData = role?.data as any;

        if (roleData) {
            form.reset({
                name: roleData.name || "",
                description: roleData.description || "",
                permissions: roleData.permissions || [],
                isDefault: roleData.isDefault || false,
                level: roleData.level || 0,
            });
        }
    }, [role, form]);

    const { mutate: updateRoleData, isPending } = useMutation({
        mutationFn: (payload: any) => updateRole(roleId, payload),
        onSuccess: (data) => {
            toast.success(data?.message || "Role updated successfully", {
                description: "Role has been updated successfully.",
            });
            queryClient.invalidateQueries({ queryKey: ["roles"] });
            queryClient.invalidateQueries({ queryKey: ["roleById", roleId] });

            router.push("/roles");
        },
        onError: (error: any) => {
            const errorMessage =
                "Failed to update role";
            toast.error(errorMessage, {
                description: error?.response?.data?.message || "An error occurred while updating the role.",
            });
        },
    });

    const onSubmit = async (payload: z.infer<typeof createRoleZodSchema>) => {
        updateRoleData(payload);
    };

    const permissionsArray: string[] = useMemo(() => {
        if (!permissions?.data) return [];
        return Array.isArray(permissions.data) ? permissions.data : Array.from(permissions.data);
    }, [permissions]);

    const groupedPermissions = useMemo(() => {
        return permissionsArray.reduce(
            (groups: Record<string, string[]>, perm: string) => {
                const moduleName = perm.includes(":")
                    ? perm.split(":")[0]
                    : perm.split("_")[0];

                if (!groups[moduleName]) {
                    groups[moduleName] = [];
                }
                groups[moduleName].push(perm);
                return groups;
            },
            {}
        );
    }, [permissionsArray]);

    const formatPermissionLabel = (perm: string) => {
        const actionPart = perm.includes(":") ? perm.split(":")[1] : perm;
        return actionPart.replace(/_/g, " ");
    };

    if (isRoleLoading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader className="mr-2 animate-spin text-primary" /> Loading role data...
            </div>
        );
    }

    return (
        <form id="roles-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field className="col-span-full">
                    <FieldLabel className="text-lg font-semibold">
                        Role Information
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
                                    <ShieldCog />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    )}
                />

                <Controller
                    name="level"
                    control={form.control}
                    render={({ field, fieldState }) => (
                        <Field data-invalid={fieldState.invalid}>
                            <FieldLabel htmlFor="level">Level</FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    id="level"
                                    type="number"
                                    placeholder="Enter level"
                                    {...field}
                                    onChange={(e) => field.onChange(Number(e.target.value))}
                                    aria-invalid={fieldState.invalid}
                                />
                                <InputGroupAddon>
                                    <Layers />
                                </InputGroupAddon>
                            </InputGroup>
                        </Field>
                    )}
                />

                <Field className="col-span-full">
                    <Controller
                        name="description"
                        control={form.control}
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="description">Description</FieldLabel>
                                <Textarea
                                    {...field}
                                    id="description"
                                    placeholder="Enter description"
                                    className="focus-visible:ring-primary h-auto max-h-24 min-h-20 resize-none focus-visible:ring-1"
                                />
                            </Field>
                        )}
                    />
                </Field>

                <Separator className="col-span-full my-3" />

                <Field className="col-span-full">
                    <FieldLabel className="text-lg font-semibold mb-4 block">
                        Permissions
                    </FieldLabel>

                    {isPermissionsLoading ? (
                        <div className="text-muted-foreground flex items-center justify-center p-6">
                            <Loader className="mr-2 animate-spin" /> Loading permissions...
                        </div>
                    ) : (
                        <Controller
                            name="permissions"
                            control={form.control}
                            render={({ field }) => (
                                <div className="flex flex-col divide-y border rounded-md">
                                    {Object.entries(groupedPermissions).map(([module, perms]) => {

                                        const radioPerms = perms.filter((p) => p.endsWith(":read_all") || p.endsWith(":read_own"));
                                        const checkboxPerms = perms.filter((p) => !p.endsWith(":read_all") && !p.endsWith(":read_own"));

                                        const isStandardSelected = checkboxPerms.every((perm) => field.value?.includes(perm));
                                        const isRadioSelected = radioPerms.length > 0 ? radioPerms.some((perm) => field.value?.includes(perm)) : true;
                                        const isAllSelected = isStandardSelected && isRadioSelected && perms.length > 0;

                                        const isSomeSelected = !isAllSelected && perms.some((perm) => field.value?.includes(perm));

                                        return (
                                            <div key={module} className="flex flex-col gap-4 p-4 transition-colors md:flex-row">
                                                <div className="md:w-1/4 flex items-start mt-1">
                                                    <h4 className="text-foreground text-base font-semibold capitalize">
                                                        {module.replace(/_/g, " ")}
                                                    </h4>
                                                </div>

                                                <div className="md:w-1/4 flex items-start mt-1">
                                                    <label className="flex cursor-pointer items-center gap-3 select-none">
                                                        <Checkbox
                                                            checked={isAllSelected || (isSomeSelected ? "indeterminate" : false)}
                                                            onCheckedChange={(checked) => {
                                                                let currentValues = [...(field.value || [])];

                                                                if (checked) {
                                                                    checkboxPerms.forEach((p) => {
                                                                        if (!currentValues.includes(p)) currentValues.push(p);
                                                                    });
                                                                    const readAll = radioPerms.find((p) => p.endsWith(":read_all"));
                                                                    const readOwn = radioPerms.find((p) => p.endsWith(":read_own"));

                                                                    if (readAll) {
                                                                        currentValues = currentValues.filter((v) => v !== readOwn);
                                                                        if (!currentValues.includes(readAll)) currentValues.push(readAll);
                                                                    } else if (readOwn) {
                                                                        if (!currentValues.includes(readOwn)) currentValues.push(readOwn);
                                                                    }
                                                                } else {
                                                                    currentValues = currentValues.filter((val) => !perms.includes(val));
                                                                }
                                                                field.onChange(currentValues);
                                                            }}
                                                        />
                                                        <span className="text-sm font-medium">Select All</span>
                                                    </label>
                                                </div>

                                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:w-2/4">
                                                    {radioPerms.length > 0 && (
                                                        <RadioGroup
                                                            value={field.value?.find((v: string) => radioPerms.includes(v)) || ""}
                                                            onValueChange={(val) => {
                                                                const currentValues = field.value?.filter((v: string) => !radioPerms.includes(v)) || [];
                                                                if (val) currentValues.push(val);
                                                                field.onChange(currentValues);
                                                            }}
                                                            className="contents"
                                                        >
                                                            {radioPerms.map((perm) => (
                                                                <div key={perm} className="group flex items-center gap-3 select-none">
                                                                    <RadioGroupItem
                                                                        value={perm}
                                                                        id={perm}
                                                                        onClick={(e) => {
                                                                            if (field.value?.includes(perm)) {
                                                                                e.preventDefault();
                                                                                const newVals = field.value.filter((v: string) => v !== perm);
                                                                                field.onChange(newVals);
                                                                            }
                                                                        }}
                                                                    />
                                                                    <Label htmlFor={perm} className="group-hover:text-primary text-sm font-normal capitalize transition-colors cursor-pointer">
                                                                        {formatPermissionLabel(perm)}
                                                                    </Label>
                                                                </div>
                                                            ))}
                                                        </RadioGroup>
                                                    )}
                                                    {checkboxPerms.map((perm) => (
                                                        <label key={perm} className="group flex cursor-pointer items-center gap-3 select-none">
                                                            <Checkbox
                                                                checked={field.value?.includes(perm)}
                                                                onCheckedChange={(checked) => {
                                                                    let currentValues = [...(field.value || [])];
                                                                    if (checked) {
                                                                        currentValues.push(perm);
                                                                    } else {
                                                                        currentValues = currentValues.filter((val) => val !== perm);
                                                                    }
                                                                    field.onChange(currentValues);
                                                                }}
                                                            />
                                                            <span className="group-hover:text-primary text-sm capitalize transition-colors">
                                                                {formatPermissionLabel(perm)}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        />
                    )}
                </Field>

                <Separator className="col-span-full my-3" />
                <Field className="col-span-full flex w-full flex-col justify-start gap-2 sm:flex-row">
                    <Button type="submit" className="w-full md:w-auto" disabled={isPending || isRoleLoading}>
                        {isPending ? (
                            <>
                                <Loader className="animate-spin mr-2 h-4 w-4" />
                                Updating...
                            </>
                        ) : (
                            <>
                                <ShieldCog className="mr-2 h-4 w-4" />
                                Update Role
                            </>
                        )}
                    </Button>
                    <Button
                        type="button"
                        className="w-full md:w-auto"
                        variant="outline"
                        disabled={isPending}
                        onClick={() => {
                            form.reset();
                            router.push("/roles");
                        }}
                    >
                        <X className="mr-2 h-4 w-4" /> Cancel
                    </Button>
                </Field>
            </FieldGroup>
        </form>
    );
};

export default RolesEditForm;