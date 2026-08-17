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
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { createVdsTdsZodSchema } from "@/modules/vds-tds/vds-tds.validation";
import { createVdsTds } from "@/services/vds-tds.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    Calculator,
    Check,
    FileText,
    Loader,
    Percent,
    Receipt,
    Search,
    X,
} from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

// 💡 নিশ্চিত করুন যে আপনার supplier.service এ fetchSuppliers ফাংশনটি আছে
import { fetchSuppliers } from "@/services/supplier.service";

const VdsTdsCreateForm = () => {
    const queryClient = useQueryClient();
    const router = useRouter();

    // --- Search & Autocomplete States ---
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [isSupplierDropdownOpen, setIsSupplierDropdownOpen] = useState(false);

    // Debounce the search term to avoid too many API calls
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Fetch Suppliers based on search term
    const { data: suppliersResponse, isLoading: isSuppliersLoading } = useQuery({
        queryKey: ["suppliers-search", debouncedSearch],
        queryFn: () => fetchSuppliers({ searchTerm: debouncedSearch, limit: 10 }),
        enabled: true,
    });
    const suppliersList = suppliersResponse?.data || [];

    const form = useForm<z.infer<typeof createVdsTdsZodSchema>>({
        resolver: zodResolver(createVdsTdsZodSchema) as any,
        mode: "onTouched",
        defaultValues: {
            supplierId: "",
            vatCodeId: "",
            supplierName: "",
            supplierBinNumber: "",
            supplierAddress: "",
            vatServiceCode: "",
            supplyType: "goods",
            isMfgStd: false,
            isIncludedInVat: false,
            mushakNo: "",
            invoiceNo: "",
            invoiceAmount: 0,
            vatRate: 0,
            taxRate: 0,
            vdsAmount: 0,
            tdsAmount: 0,
            netPayableAmount: 0,
            status: "draft",
        },
    });

    // --- Auto-fill Function ---
    const handleSupplierSelect = (supplier: any) => {
        // Set values directly to form
        form.setValue("supplierId", supplier._id, { shouldValidate: true });
        form.setValue("supplierName", supplier.companyName, { shouldValidate: true });
        form.setValue("supplierBinNumber", supplier.binNumber || "", { shouldValidate: true });

        const address = supplier.address?.billing?.addressLine1 || "";
        form.setValue("supplierAddress", address, { shouldValidate: true });

        // Close dropdown and clear search visually (optional)
        setIsSupplierDropdownOpen(false);
        setSearchTerm(supplier.companyName);
    };

    // --- Calculations Watchers ---
    const invoiceAmount = form.watch("invoiceAmount") || 0;
    const vatRate = form.watch("vatRate") || 0;
    const taxRate = form.watch("taxRate") || 0;
    const isIncludedInVat = form.watch("isIncludedInVat");
    const isMfgStd = form.watch("isMfgStd");

    useEffect(() => {
        const vRate = Number(vatRate) / 100;
        const tRate = Number(taxRate) / 100;
        const amount = Number(invoiceAmount);

        let vds = 0;
        let tds = 0;
        let payable = amount;

        if (isIncludedInVat) {
            vds = (amount / (1 + vRate)) * vRate;
            tds = (amount - vds) * tRate;
        } else {
            vds = amount * vRate;
            tds = amount * tRate;
        }

        if (isMfgStd) {
            payable = amount - tds;
        } else {
            payable = isIncludedInVat ? amount - vds - tds : amount - tds;
        }

        form.setValue("vdsAmount", Number(vds.toFixed(2)));
        form.setValue("tdsAmount", Number(tds.toFixed(2)));
        form.setValue("netPayableAmount", Number(payable.toFixed(2)));
    }, [invoiceAmount, vatRate, taxRate, isIncludedInVat, isMfgStd, form]);

    const { mutate: submitVds, isPending } = useMutation({
        mutationFn: createVdsTds,
        onSuccess: (data) => {
            toast.success(data?.message || "Assessment saved successfully", {
                description: "VDS/TDS calculation has been successfully recorded.",
            });
            queryClient.invalidateQueries({ queryKey: ["vds-tds"] });
            router.push("/vds-tds");
            form.reset();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to save assessment", {
                description: "An error occurred while saving the record.",
            });
        },
    });

    const onSubmit = async (payload: z.infer<typeof createVdsTdsZodSchema>) => {
        submitVds(payload);
    };

    return (
        <form id="vds-tds-create-form" onSubmit={form.handleSubmit(onSubmit)} className="mt-4 pb-10">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

                <div className="xl:col-span-2 space-y-6">
                    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 p-5 border rounded-lg bg-background shadow-sm">
                        <Field className="col-span-full">
                            <FieldLabel className="text-lg font-semibold text-primary">Supplier & Invoice Info</FieldLabel>
                            <Separator className="my-2" />
                        </Field>

                        {/* 💡 Custom Searchable Dropdown for Supplier */}
                        <div className="col-span-full relative">
                            <FieldLabel>Search Supplier Database</FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    placeholder="Type name, phone or BIN to search..."
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setIsSupplierDropdownOpen(true);
                                    }}
                                    onFocus={() => setIsSupplierDropdownOpen(true)}
                                    // Delay blur to allow click event on dropdown items
                                    onBlur={() => setTimeout(() => setIsSupplierDropdownOpen(false), 200)}
                                />
                                <InputGroupAddon><Search className="size-4 text-muted-foreground" /></InputGroupAddon>
                            </InputGroup>

                            {/* Dropdown List */}
                            {isSupplierDropdownOpen && (
                                <div className="absolute z-50 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-y-auto">
                                    {isSuppliersLoading ? (
                                        <div className="p-3 text-sm text-muted-foreground flex items-center">
                                            <Loader className="size-4 animate-spin mr-2" /> Searching...
                                        </div>
                                    ) : suppliersList.length > 0 ? (
                                        suppliersList.map((sup: any) => (
                                            <div
                                                key={sup._id}
                                                className="p-3 hover:bg-muted cursor-pointer border-b last:border-0 transition-colors"
                                                onClick={() => handleSupplierSelect(sup)}
                                            >
                                                <div className="font-semibold text-sm">{sup.companyName}</div>
                                                <div className="text-xs text-muted-foreground mt-0.5">
                                                    Phone: {sup.primaryPhone || 'N/A'} | BIN: {sup.binNumber || 'N/A'}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-3 text-sm text-muted-foreground">No suppliers found.</div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Hidden Supplier ID Field for Zod Validation */}
                        <input type="hidden" {...form.register("supplierId")} />

                        <Controller
                            name="supplierName"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="supplierName">Supplier Name (Editable) <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1 bg-muted/20">
                                        <InputGroupInput id="supplierName" placeholder="Auto-filled from search" {...field} />
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />

                        <Controller
                            name="supplierBinNumber"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="supplierBinNumber">BIN Number (Editable)</FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1 bg-muted/20">
                                        <InputGroupInput id="supplierBinNumber" placeholder="Auto-filled from search" {...field} />
                                    </InputGroup>
                                </Field>
                            )}
                        />

                        <Controller
                            name="supplierAddress"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="col-span-full">
                                    <FieldLabel htmlFor="supplierAddress">Supplier Address (Editable)</FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1 bg-muted/20">
                                        <InputGroupInput id="supplierAddress" placeholder="Auto-filled from search" {...field} />
                                    </InputGroup>
                                </Field>
                            )}
                        />

                        <Separator className="col-span-full my-2 opacity-50" />

                        <Controller
                            name="invoiceNo"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="invoiceNo">Invoice Number <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput id="invoiceNo" placeholder="Invoice No" {...field} />
                                        <InputGroupAddon><FileText className="size-4" /></InputGroupAddon>
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />

                        <Controller
                            name="mushakNo"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="mushakNo">Mushak 6.3 No</FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput id="mushakNo" placeholder="Mushak No" {...field} />
                                    </InputGroup>
                                </Field>
                            )}
                        />

                        <Controller
                            name="vatServiceCode"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="vatServiceCode">Service Code <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput id="vatServiceCode" placeholder="e.g. S074.00" {...field} />
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />

                        <Controller
                            name="supplyType"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="supplyType">Supply Type</FieldLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <SelectTrigger id="supplyType">
                                            <SelectValue placeholder="Select type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="goods">Goods</SelectItem>
                                            <SelectItem value="services">Service</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            )}
                        />
                    </FieldGroup>

                    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 p-5 border rounded-lg bg-background shadow-sm">
                        <Field className="col-span-full">
                            <FieldLabel className="text-lg font-semibold text-primary">Calculation Config</FieldLabel>
                            <Separator className="my-2" />
                        </Field>

                        <Controller
                            name="isMfgStd"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="isMfgStd">Manufacturer / Standard?</FieldLabel>
                                    <Select onValueChange={(val) => field.onChange(val === "true")} value={field.value ? "true" : "false"}>
                                        <SelectTrigger id="isMfgStd">
                                            <SelectValue placeholder="Select" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="true">Yes</SelectItem>
                                            <SelectItem value="false">No</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            )}
                        />

                        <Controller
                            name="isIncludedInVat"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="isIncludedInVat">VAT Term (Inclusive?)</FieldLabel>
                                    <Select onValueChange={(val) => field.onChange(val === "true")} value={field.value ? "true" : "false"}>
                                        <SelectTrigger id="isIncludedInVat">
                                            <SelectValue placeholder="Select" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="true">Yes (Including)</SelectItem>
                                            <SelectItem value="false">No (Excluding)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </Field>
                            )}
                        />

                        <Controller
                            name="vatRate"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="vatRate">VAT Rate <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput type="number" placeholder="0" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        <InputGroupAddon><Percent className="size-4" /></InputGroupAddon>
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />

                        <Controller
                            name="taxRate"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="taxRate">Tax Rate <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput type="number" placeholder="0" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        <InputGroupAddon><Percent className="size-4" /></InputGroupAddon>
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />

                        <Controller
                            name="invoiceAmount"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="col-span-full mt-2">
                                    <FieldLabel htmlFor="invoiceAmount" className="text-base">Total Invoice Value (৳) <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput type="number" placeholder="0.00" className="text-lg font-semibold" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                                        <InputGroupAddon><Receipt className="size-5 text-primary" /></InputGroupAddon>
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />
                    </FieldGroup>
                </div>

                <div className="xl:col-span-1">
                    <div className="sticky top-6 p-6 border-2 border-primary/20 rounded-xl bg-primary/5 shadow-md flex flex-col gap-4">
                        <div className="flex items-center gap-2 text-primary pb-2 border-b border-primary/20">
                            <Calculator className="size-5" />
                            <h3 className="text-lg font-bold">Assessment Summary</h3>
                        </div>

                        <div className="space-y-4 pt-2">
                            <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
                                <span>Invoice Value:</span>
                                <span className="text-foreground">৳ {Number(invoiceAmount).toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between items-center p-3 rounded bg-yellow-400/20 border border-yellow-400/50">
                                <span className="font-semibold text-yellow-800 dark:text-yellow-500">VDS Amount:</span>
                                <span className="font-bold text-yellow-800 dark:text-yellow-500">
                                    ৳ {form.watch("vdsAmount")?.toFixed(2) || "0.00"}
                                </span>
                            </div>

                            <div className="flex justify-between items-center p-3 rounded bg-yellow-400/20 border border-yellow-400/50">
                                <span className="font-semibold text-yellow-800 dark:text-yellow-500">TDS Amount:</span>
                                <span className="font-bold text-yellow-800 dark:text-yellow-500">
                                    ৳ {form.watch("tdsAmount")?.toFixed(2) || "0.00"}
                                </span>
                            </div>

                            <Separator className="my-2 border-primary/20" />

                            <div className="flex flex-col gap-1 p-4 rounded-lg bg-primary text-primary-foreground shadow-inner">
                                <span className="text-sm opacity-90">Net Payable to Supplier</span>
                                <span className="text-2xl font-bold tracking-tight">
                                    ৳ {form.watch("netPayableAmount")?.toFixed(2) || "0.00"}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-3">
                            <Button type="submit" size="lg" className="w-full text-md" disabled={isPending || invoiceAmount <= 0}>
                                {isPending ? (
                                    <><Loader className="animate-spin mr-2" /> Saving...</>
                                ) : (
                                    <><Check className="mr-2" /> Save Assessment</>
                                )}
                            </Button>
                            <Button type="button" variant="outline" className="w-full" onClick={() => router.push("/vds-tds")}>
                                <X className="mr-2 size-4" /> Cancel
                            </Button>
                        </div>
                    </div>
                </div>

            </div>
        </form>
    );
};

export default VdsTdsCreateForm;