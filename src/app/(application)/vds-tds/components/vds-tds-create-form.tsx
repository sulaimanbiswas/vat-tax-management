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
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Separator } from "@/components/ui/separator";
import { vdsTdsCreatePayload } from "@/modules/vds-tds/vds-tds.validation";
import { createVdsTds } from "@/services/vds-tds.service";
import { fetchSuppliers } from "@/services/supplier.service";
import { fetchVatCodes } from "@/services/vat-code.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import {
    Calculator,
    Calendar as CalendarIcon,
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
import { IVdsTds } from "@/modules/vds-tds/vds-tds.interface";
import { VdsTdsCreatedDialog } from "./vds-tds-created-dialog";

const VdsTdsCreateForm = () => {
    const queryClient = useQueryClient();
    const router = useRouter();

    const [supplierSearch, setSupplierSearch] = useState("");
    const [debouncedSupplierSearch, setDebouncedSupplierSearch] = useState("");
    const [isSupplierDropdownOpen, setIsSupplierDropdownOpen] = useState(false);

    const [vatSearch, setVatSearch] = useState("");
    const [debouncedVatSearch, setDebouncedVatSearch] = useState("");
    const [isVatDropdownOpen, setIsVatDropdownOpen] = useState(false);
    const [createdAssessment, setCreatedAssessment] = useState<IVdsTds | null>(null);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSupplierSearch(supplierSearch), 300);
        return () => clearTimeout(timer);
    }, [supplierSearch]);

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedVatSearch(vatSearch), 300);
        return () => clearTimeout(timer);
    }, [vatSearch]);

    const { data: suppliersResponse, isLoading: isSuppliersLoading } = useQuery({
        queryKey: ["suppliers-search", debouncedSupplierSearch],
        queryFn: () => fetchSuppliers({ searchTerm: debouncedSupplierSearch, limit: 10 }),
    });

    const { data: vatCodesResponse, isLoading: isVatCodesLoading } = useQuery({
        queryKey: ["vat-codes-search", debouncedVatSearch],
        queryFn: () => fetchVatCodes({ searchTerm: debouncedVatSearch, limit: 10 }),
    });

    const suppliersList = suppliersResponse?.data || [];
    const vatCodesList = vatCodesResponse?.data || [];

    const form = useForm<z.infer<typeof vdsTdsCreatePayload>>({
        resolver: zodResolver(vdsTdsCreatePayload) as any,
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
            mushakDate: undefined,
            invoiceNo: "",
            invoiceDate: undefined,
            invoiceAmount: "" as any,
            vatRate: "" as any,
            taxRate: "" as any,
            vdsAmount: "" as any,
            tdsAmount: "" as any,
            netPayableAmount: "" as any,
            status: "finalized" as any,
        },
    });

    const handleSupplierSelect = (supplier: any) => {
        form.setValue("supplierId", supplier._id, { shouldValidate: true });
        form.setValue("supplierName", supplier.companyName, { shouldValidate: true });
        form.setValue("supplierBinNumber", supplier.binNumber || "", { shouldValidate: true });
        form.setValue("supplierAddress", supplier.address?.billing?.addressLine1 || "", { shouldValidate: true });
        setIsSupplierDropdownOpen(false);
        setSupplierSearch(supplier.companyName);
    };

    const handleVatCodeSelect = (vatCode: any) => {
        form.setValue("vatCodeId", vatCode._id, { shouldValidate: true });
        form.setValue("vatServiceCode", vatCode.serviceCode, { shouldValidate: true });
        form.setValue("vatRate", String(vatCode.vatRate) as any, { shouldValidate: true }); // String হিসেবে সেট করা হলো
        form.setValue("taxRate", String(vatCode.sdRate ?? 0), { shouldValidate: true });
        setIsVatDropdownOpen(false);
        setVatSearch(`${vatCode.serviceCode} - ${vatCode.serviceName}`);
    };

    const invoiceAmount = form.watch("invoiceAmount");
    const vatRate = form.watch("vatRate");
    const taxRate = form.watch("taxRate");
    const isIncludedInVat = form.watch("isIncludedInVat");
    const isMfgStd = form.watch("isMfgStd");

    useEffect(() => {
        const vRate = Number(vatRate || 0) / 100;
        const tRate = Number(taxRate || 0) / 100;
        const amount = Number(invoiceAmount || 0);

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

        form.setValue("vdsAmount", vds.toFixed(2) as any);
        form.setValue("tdsAmount", tds.toFixed(2) as any);
        form.setValue("netPayableAmount", payable.toFixed(2) as any);
    }, [invoiceAmount, vatRate, taxRate, isIncludedInVat, isMfgStd, form]);

    const { mutate: submitVds, isPending } = useMutation({
        mutationFn: createVdsTds,
        onSuccess: (data) => {
            toast.success(data?.message || "Assessment saved successfully", {
                description: "VDS/TDS calculation has been successfully recorded.",
            });
            queryClient.invalidateQueries({ queryKey: ["vds-tds"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
            setCreatedAssessment(data.data);
            form.reset();
        },
        onError: (error: any) => {
            toast.error(error?.response?.data?.message || "Failed to save assessment", {
                description: "An error occurred while saving the record.",
            });
        },
    });

    const onSubmit = async (payload: z.infer<typeof vdsTdsCreatePayload>) => {
        const formattedPayload = {
            ...payload,
            invoiceAmount: Number(payload.invoiceAmount),
            vatRate: Number(payload.vatRate),
            taxRate: Number(payload.taxRate),
            vdsAmount: Number(payload.vdsAmount),
            tdsAmount: Number(payload.tdsAmount),
            netPayableAmount: Number(payload.netPayableAmount),
        };
        submitVds(formattedPayload as any);
    };

    return (
        <form
            id="vds-tds-create-form"
            onSubmit={form.handleSubmit(onSubmit)}
            onKeyDown={(e) => {
                if (e.key === "Enter" && (e.target as HTMLElement).tagName !== "TEXTAREA") {
                    e.preventDefault();
                }
            }}
            className="mt-4 pb-10"
        >
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 xl:items-start relative">

                <div className="xl:col-span-2 space-y-6">
                    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 p-5 border rounded-lg bg-background shadow-sm">
                        <Field className="col-span-full">
                            <FieldLabel className="text-lg font-semibold text-primary">Supplier Info</FieldLabel>
                            <Separator className="my-2" />
                        </Field>

                        <div className="col-span-full relative">
                            <FieldLabel className="mb-2">Search Supplier <span className="text-destructive">*</span></FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    placeholder="Type name, phone or BIN to search..."
                                    value={supplierSearch}
                                    onChange={(e) => {
                                        setSupplierSearch(e.target.value);
                                        setIsSupplierDropdownOpen(true);
                                    }}
                                    onFocus={() => setIsSupplierDropdownOpen(true)}
                                    onBlur={() => setTimeout(() => setIsSupplierDropdownOpen(false), 200)}
                                />
                                <InputGroupAddon><Search className="size-4 text-muted-foreground" /></InputGroupAddon>
                            </InputGroup>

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

                        <input type="hidden" {...form.register("supplierId")} />
                        <input type="hidden" {...form.register("vatCodeId")} />

                        <Controller
                            name="supplierName"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="supplierName">Supplier Name <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1 bg-muted/20">
                                        <InputGroupInput id="supplierName" placeholder="Auto-filled" {...field} value={field.value ?? ""} />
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
                                    <FieldLabel htmlFor="supplierBinNumber">BIN Number</FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1 bg-muted/20">
                                        <InputGroupInput id="supplierBinNumber" placeholder="Auto-filled" {...field} value={field.value ?? ""} />
                                    </InputGroup>
                                </Field>
                            )}
                        />

                        <Controller
                            name="supplierAddress"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="col-span-full">
                                    <FieldLabel htmlFor="supplierAddress">Supplier Address</FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1 bg-muted/20">
                                        <InputGroupInput id="supplierAddress" placeholder="Auto-filled" {...field} value={field.value ?? ""} />
                                    </InputGroup>
                                </Field>
                            )}
                        />
                    </FieldGroup>

                    <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 p-5 border rounded-lg bg-background shadow-sm">
                        <Field className="col-span-full">
                            <FieldLabel className="text-lg font-semibold text-primary">Invoice Details</FieldLabel>
                            <Separator className="my-2" />
                        </Field>

                        <Controller
                            name="invoiceNo"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="invoiceNo">Invoice Number <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput id="invoiceNo" placeholder="Invoice No" {...field} value={field.value ?? ""} />
                                        <InputGroupAddon><FileText className="size-4" /></InputGroupAddon>
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />

                        <Controller
                            name="invoiceDate"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="flex flex-col">
                                    <FieldLabel>Invoice Date <span className="text-destructive">*</span></FieldLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                data-empty={!field.value}
                                                className={`w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground ${fieldState.invalid ? 'border-destructive ring-destructive focus-visible:ring-destructive' : ''}`}
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value ? new Date(field.value) : undefined}
                                                onSelect={field.onChange}
                                            />
                                        </PopoverContent>
                                    </Popover>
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
                                        <InputGroupInput id="mushakNo" placeholder="Mushak No" {...field} value={field.value ?? ""} />
                                    </InputGroup>
                                </Field>
                            )}
                        />

                        <Controller
                            name="mushakDate"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="flex flex-col">
                                    <FieldLabel>Mushak Date</FieldLabel>
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                data-empty={!field.value}
                                                className="w-full justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
                                            >
                                                <CalendarIcon className="mr-2 h-4 w-4" />
                                                {field.value ? format(new Date(field.value), "PPP") : <span>Pick a date</span>}
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={field.value ? new Date(field.value) : undefined}
                                                onSelect={field.onChange}
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </Field>
                            )}
                        />

                        <div className="relative">
                            <FieldLabel className="mb-2">Search VAT Service Code <span className="text-destructive">*</span></FieldLabel>
                            <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                <InputGroupInput
                                    placeholder="Type code (e.g. S074.00) or name..."
                                    value={vatSearch}
                                    onChange={(e) => {
                                        setVatSearch(e.target.value);
                                        setIsVatDropdownOpen(true);
                                    }}
                                    onFocus={() => setIsVatDropdownOpen(true)}
                                    onBlur={() => setTimeout(() => setIsVatDropdownOpen(false), 200)}
                                />
                                <InputGroupAddon><Search className="size-4 text-muted-foreground" /></InputGroupAddon>
                            </InputGroup>

                            {isVatDropdownOpen && (
                                <div className="absolute z-50 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-y-auto">
                                    {isVatCodesLoading ? (
                                        <div className="p-3 text-sm text-muted-foreground flex items-center">
                                            <Loader className="size-4 animate-spin mr-2" /> Searching...
                                        </div>
                                    ) : vatCodesList.length > 0 ? (
                                        vatCodesList.map((code: any) => (
                                            <div
                                                key={code._id}
                                                className="p-3 hover:bg-muted cursor-pointer border-b last:border-0 transition-colors"
                                                onClick={() => handleVatCodeSelect(code)}
                                            >
                                                <div className="font-semibold text-sm text-primary">{code.serviceCode}</div>
                                                <div className="text-xs text-muted-foreground mt-0.5">
                                                    {code.serviceName} | <span className="font-medium text-foreground">VAT Rate: {code.vatRate}% | TDS Rate: {code.sdRate ?? 0}%</span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="p-3 text-sm text-muted-foreground">No VAT Code found.</div>
                                    )}
                                </div>
                            )}
                        </div>

                        <Controller
                            name="vatServiceCode"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="hidden">
                                    <InputGroupInput id="vatServiceCode" {...field} value={field.value ?? ""} />
                                </Field>
                            )}
                        />

                        <Controller
                            name="supplyType"
                            control={form.control}
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid}>
                                    <FieldLabel htmlFor="supplyType">Supply Type <span className="text-destructive">*</span></FieldLabel>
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
                                    <FieldLabel htmlFor="isMfgStd">Manufacturer / Standard? <span className="text-destructive">*</span></FieldLabel>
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
                                    <FieldLabel htmlFor="isIncludedInVat">VAT Term (Inclusive?) <span className="text-destructive">*</span></FieldLabel>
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
                                    <FieldLabel htmlFor="vatRate">VAT Rate (Auto-filled) <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1 bg-muted/20">
                                        <InputGroupInput
                                            type="number"
                                            placeholder="0"
                                            {...field}
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                        />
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
                                    <FieldLabel htmlFor="taxRate">Tax Rate (TDS, Auto-filled) <span className="text-destructive">*</span></FieldLabel>
                                    <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                                        <InputGroupInput
                                            type="number"
                                            placeholder="0"
                                            {...field}
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                        />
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
                                        <InputGroupInput
                                            type="number"
                                            placeholder="0.00"
                                            className="text-lg font-semibold"
                                            {...field}
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                        />
                                        <InputGroupAddon><Receipt className="size-5 text-primary" /></InputGroupAddon>
                                    </InputGroup>
                                    {fieldState.error && <p className="text-xs text-destructive mt-1">{fieldState.error.message}</p>}
                                </Field>
                            )}
                        />
                    </FieldGroup>
                </div>

                <div className="xl:col-span-1 xl:sticky xl:top-6 xl:self-start h-fit">
                    <div className="p-6 border-2 border-primary/20 rounded-xl bg-primary/5 shadow-md flex flex-col gap-4">
                        <div className="flex items-center gap-2 text-primary pb-2 border-b border-primary/20">
                            <Calculator className="size-5" />
                            <h3 className="text-lg font-bold">Assessment Summary</h3>
                        </div>

                        <div className="space-y-4 pt-2">
                            <div className="flex justify-between items-center text-sm font-medium text-muted-foreground">
                                <span>Invoice Value:</span>
                                <span className="text-foreground">৳ {Number(invoiceAmount || 0).toFixed(2)}</span>
                            </div>

                            <div className="flex justify-between items-center p-3 rounded bg-yellow-400/20 border border-yellow-400/50">
                                <span className="font-semibold text-yellow-800 dark:text-yellow-500">VDS ({isIncludedInVat ? "Included" : "Excluded"}):</span>
                                <span className="font-bold text-yellow-800 dark:text-yellow-500">
                                    ৳ {Number(form.watch("vdsAmount") || 0).toFixed(2)}
                                </span>
                            </div>

                            <div className="flex justify-between items-center p-3 rounded bg-yellow-400/20 border border-yellow-400/50">
                                <span className="font-semibold text-yellow-800 dark:text-yellow-500">TDS Amount:</span>
                                <span className="font-bold text-yellow-800 dark:text-yellow-500">
                                    ৳ {Number(form.watch("tdsAmount") || 0).toFixed(2)}
                                </span>
                            </div>

                            <Separator className="my-2 border-primary/20" />

                            <div className="flex flex-col gap-1 p-4 rounded-lg bg-primary text-primary-foreground shadow-inner">
                                <span className="text-sm opacity-90">Net Payable to Supplier</span>
                                <span className="text-2xl font-bold tracking-tight">
                                    ৳ {Number(form.watch("netPayableAmount") || 0).toFixed(2)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col gap-3">
                            <Button type="submit" size="lg" className="w-full text-md" disabled={isPending || Number(invoiceAmount || 0) <= 0}>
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
            <VdsTdsCreatedDialog
                assessment={createdAssessment}
                onGoToRegister={() => router.push("/vds-tds")}
            />
        </form>
    );
};

export default VdsTdsCreateForm;
