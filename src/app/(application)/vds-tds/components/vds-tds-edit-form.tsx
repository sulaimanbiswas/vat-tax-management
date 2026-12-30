"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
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
import { vdsTdsUpdatePayload } from "@/modules/vds-tds/vds-tds.validation"; // 💡 Update Schema
import { fetchVdsTdsById, updateVdsTds } from "@/services/vds-tds.service";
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

interface VdsTdsEditFormProps {
  vdsTdsId: string;
}

const VdsTdsEditForm = ({ vdsTdsId }: VdsTdsEditFormProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const [supplierSearch, setSupplierSearch] = useState("");
  const [isSupplierDropdownOpen, setIsSupplierDropdownOpen] = useState(false);

  const [vatSearch, setVatSearch] = useState("");
  const [debouncedVatSearch, setDebouncedVatSearch] = useState("");
  const [isVatDropdownOpen, setIsVatDropdownOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedVatSearch(vatSearch), 300);
    return () => clearTimeout(timer);
  }, [vatSearch]);

  const { data: vdsTdsResponse, isLoading: isFetchingData } = useQuery({
    queryKey: ["vdsTdsById", vdsTdsId],
    queryFn: () => fetchVdsTdsById(vdsTdsId),
    enabled: !!vdsTdsId,
  });
  const existingData = vdsTdsResponse?.data;
  const existingSupplier = existingData?.supplierId;
  const existingSupplierTin =
    existingSupplier &&
    typeof existingSupplier === "object" &&
    "tinNumber" in existingSupplier &&
    typeof existingSupplier.tinNumber === "string"
      ? existingSupplier.tinNumber
      : "";

  const { data: suppliersResponse, isLoading: isSuppliersLoading } = useQuery({
    queryKey: ["suppliers-search", supplierSearch],
    queryFn: () => fetchSuppliers({ searchTerm: supplierSearch, limit: 10 }),
  });

  const { data: vatCodesResponse, isLoading: isVatCodesLoading } = useQuery({
    queryKey: ["vat-codes-search", debouncedVatSearch],
    queryFn: () => fetchVatCodes({ searchTerm: debouncedVatSearch, limit: 10 }),
  });

  const suppliersList = suppliersResponse?.data || [];
  const vatCodesList = vatCodesResponse?.data || [];

  const form = useForm<z.infer<typeof vdsTdsUpdatePayload>>({
    resolver: zodResolver(vdsTdsUpdatePayload) as any,
    mode: "onTouched",
    defaultValues: {
      supplierId: "",
      vatCodeId: "",
      supplierName: "",
      supplierBinNumber: "",
      supplierTinNumber: "",
      supplierAddress: "",
      vatServiceCode: "",
      supplyType: "goods",
      isMfgStd: false,
      isIncludedInVat: false,
      mushakNo: "",
      mushakDate: undefined,
      invoiceNo: "",
      invoiceDate: undefined,
      remark: "",
      invoiceAmount: "",
      vatRate: "",
      taxRate: "",
      vdsAmount: "",
      tdsAmount: "",
      netPayableAmount: "",
      status: "draft",
    },
    values: existingData
      ? {
          supplierId:
            existingData.supplierId?._id?.toString() ||
            existingData.supplierId?.toString() ||
            "",
          vatCodeId:
            existingData.vatCodeId?._id?.toString() ||
            existingData.vatCodeId?.toString() ||
            "",
          supplierName: existingData.supplierName || "",
          supplierBinNumber: existingData.supplierBinNumber || "",
          supplierTinNumber:
            existingData.supplierTinNumber ?? existingSupplierTin,
          supplierAddress: existingData.supplierAddress || "",
          vatServiceCode: existingData.vatServiceCode || "",
          supplyType: existingData.supplyType || "goods",
          isMfgStd: existingData.isMfgStd || false,
          isIncludedInVat: existingData.isIncludedInVat || false,
          mushakNo: existingData.mushakNo || "",
          mushakDate: existingData.mushakDate
            ? new Date(existingData.mushakDate)
            : undefined,
          invoiceNo: existingData.invoiceNo || "",
          invoiceDate: existingData.invoiceDate
            ? new Date(existingData.invoiceDate)
            : undefined,
          remark: existingData.remark ?? "",
          invoiceAmount: existingData.invoiceAmount?.toString() || "",
          vatRate: existingData.vatRate?.toString() || "",
          taxRate: existingData.taxRate?.toString() || "",
          vdsAmount: existingData.vdsAmount?.toString() || "",
          tdsAmount: existingData.tdsAmount?.toString() || "",
          netPayableAmount: existingData.netPayableAmount?.toString() || "",
          status: existingData.status || "draft",
        }
      : undefined,
  });

  useEffect(() => {
    if (existingData) {
      if (existingData.supplierName)
        setSupplierSearch(existingData.supplierName);
      if (existingData.vatServiceCode)
        setVatSearch(existingData.vatServiceCode);
    }
  }, [existingData]);

  const handleSupplierSelect = (supplier: any) => {
    form.setValue("supplierId", supplier._id, { shouldValidate: true });
    form.setValue("supplierName", supplier.companyName, {
      shouldValidate: true,
    });
    form.setValue("supplierBinNumber", supplier.binNumber || "", {
      shouldValidate: true,
    });
    form.setValue("supplierTinNumber", supplier.tinNumber || "", {
      shouldValidate: true,
    });
    form.setValue(
      "supplierAddress",
      supplier.address?.billing?.addressLine1 || "",
      { shouldValidate: true },
    );
    setIsSupplierDropdownOpen(false);
    setSupplierSearch(supplier.companyName);
  };

  const handleVatCodeSelect = (vatCode: any) => {
    form.setValue("vatCodeId", vatCode._id, { shouldValidate: true });
    form.setValue("vatServiceCode", vatCode.serviceCode, {
      shouldValidate: true,
    });
    form.setValue("vatRate", String(vatCode.vatRate) as any, {
      shouldValidate: true,
    });
    form.setValue("taxRate", String(vatCode.sdRate ?? 0), {
      shouldValidate: true,
    });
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

  const { mutate: editVdsTds, isPending } = useMutation({
    mutationFn: (payload: any) => updateVdsTds(vdsTdsId, payload),
    onSuccess: (data) => {
      toast.success(data?.message || "Assessment updated successfully", {
        description: "VDS/TDS calculation has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["vds-tds"] });
      queryClient.invalidateQueries({ queryKey: ["vdsTdsById", vdsTdsId] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-summary"] });
      router.push("/vds-tds");
      form.reset();
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to update assessment",
        {
          description: "An error occurred while updating the record.",
        },
      );
    },
  });

  const onSubmit = async (payload: z.infer<typeof vdsTdsUpdatePayload>) => {
    const formattedPayload = {
      ...payload,
      invoiceAmount: Number(payload.invoiceAmount),
      vatRate: Number(payload.vatRate),
      taxRate: Number(payload.taxRate),
      vdsAmount: Number(payload.vdsAmount),
      tdsAmount: Number(payload.tdsAmount),
      netPayableAmount: Number(payload.netPayableAmount),
    };
    editVdsTds(formattedPayload);
  };

  if (isFetchingData) {
    return (
      <div className="flex h-60 w-full items-center justify-center">
        <Loader className="text-primary size-8 animate-spin" />
        <span className="text-muted-foreground ml-3 text-lg font-medium">
          Loading Assessment Data...
        </span>
      </div>
    );
  }

  return (
    <form
      id="vds-tds-edit-form"
      onSubmit={form.handleSubmit(onSubmit)}
      onKeyDown={(e) => {
        if (
          e.key === "Enter" &&
          (e.target as HTMLElement).tagName !== "TEXTAREA"
        ) {
          e.preventDefault();
        }
      }}
      className="mt-4 pb-10"
    >
      <div className="relative grid grid-cols-1 gap-6 xl:grid-cols-3 xl:items-start">
        <div className="space-y-6 xl:col-span-2">
          <FieldGroup className="bg-background grid grid-cols-1 gap-4 rounded-lg border p-5 shadow-sm sm:grid-cols-2">
            <Field className="col-span-full">
              <FieldLabel className="text-primary text-lg font-semibold">
                Supplier Info
              </FieldLabel>
              <Separator className="my-2" />
            </Field>

            <div className="relative col-span-full">
              <FieldLabel className="mb-2">
                Search to Change Supplier
              </FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  placeholder="Type name, phone, BIN or TIN to change..."
                  value={supplierSearch}
                  onChange={(e) => {
                    setSupplierSearch(e.target.value);
                    setIsSupplierDropdownOpen(true);
                  }}
                  onFocus={() => setIsSupplierDropdownOpen(true)}
                  onBlur={() =>
                    setTimeout(() => setIsSupplierDropdownOpen(false), 200)
                  }
                />
                <InputGroupAddon>
                  <Search className="text-muted-foreground size-4" />
                </InputGroupAddon>
              </InputGroup>

              {isSupplierDropdownOpen && (
                <div className="bg-background absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border shadow-lg">
                  {isSuppliersLoading ? (
                    <div className="text-muted-foreground flex items-center p-3 text-sm">
                      <Loader className="mr-2 size-4 animate-spin" />{" "}
                      Searching...
                    </div>
                  ) : suppliersList.length > 0 ? (
                    suppliersList.map((sup: any) => (
                      <div
                        key={sup._id}
                        className="hover:bg-muted cursor-pointer border-b p-3 transition-colors last:border-0"
                        onClick={() => handleSupplierSelect(sup)}
                      >
                        <div className="text-sm font-semibold">
                          {sup.companyName}
                        </div>
                        <div className="text-muted-foreground mt-0.5 text-xs">
                          Phone: {sup.primaryPhone || "N/A"} | BIN:{" "}
                          {sup.binNumber || "N/A"} | TIN:{" "}
                          {sup.tinNumber || "N/A"}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-muted-foreground p-3 text-sm">
                      No suppliers found.
                    </div>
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
                <Field
                  data-invalid={fieldState.invalid}
                  className="col-span-full"
                >
                  <FieldLabel htmlFor="supplierName">
                    Supplier Name <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive bg-muted/20 has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="supplierName"
                      placeholder="Auto-filled"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </InputGroup>
                  {fieldState.error && (
                    <p className="text-destructive mt-1 text-xs">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />

            <Controller
              name="supplierBinNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplierBinNumber">
                    BIN Number
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary bg-muted/20 has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="supplierBinNumber"
                      placeholder="Auto-filled"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="supplierTinNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplierTinNumber">
                    TIN Number
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary bg-muted/20 has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="supplierTinNumber"
                      placeholder="Auto-filled"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="supplierAddress"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="col-span-full"
                >
                  <FieldLabel htmlFor="supplierAddress">
                    Supplier Address
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary bg-muted/20 has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="supplierAddress"
                      placeholder="Auto-filled"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </InputGroup>
                </Field>
              )}
            />
          </FieldGroup>

          <FieldGroup className="bg-background grid grid-cols-1 gap-4 rounded-lg border p-5 shadow-sm sm:grid-cols-2">
            <Field className="col-span-full">
              <FieldLabel className="text-primary text-lg font-semibold">
                Invoice Details
              </FieldLabel>
              <Separator className="my-2" />
            </Field>

            <Controller
              name="invoiceNo"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="invoiceNo">
                    Invoice Number <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="invoiceNo"
                      placeholder="Invoice No"
                      {...field}
                      value={field.value ?? ""}
                    />
                    <InputGroupAddon>
                      <FileText className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.error && (
                    <p className="text-destructive mt-1 text-xs">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />

            <Controller
              name="invoiceDate"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="flex flex-col"
                >
                  <FieldLabel>
                    Invoice Date <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        data-empty={!field.value}
                        className={`data-[empty=true]:text-muted-foreground w-full justify-start text-left font-normal ${fieldState.invalid ? "border-destructive ring-destructive focus-visible:ring-destructive" : ""}`}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? (
                          format(new Date(field.value), "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={
                          field.value ? new Date(field.value) : undefined
                        }
                        onSelect={field.onChange}
                      />
                    </PopoverContent>
                  </Popover>
                  {fieldState.error && (
                    <p className="text-destructive mt-1 text-xs">
                      {fieldState.error.message}
                    </p>
                  )}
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
                    <InputGroupInput
                      id="mushakNo"
                      placeholder="Mushak No"
                      {...field}
                      value={field.value ?? ""}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="mushakDate"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="flex flex-col"
                >
                  <FieldLabel>Mushak Date</FieldLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        type="button"
                        variant="outline"
                        data-empty={!field.value}
                        className="data-[empty=true]:text-muted-foreground w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value ? (
                          format(new Date(field.value), "PPP")
                        ) : (
                          <span>Pick a date</span>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={
                          field.value ? new Date(field.value) : undefined
                        }
                        onSelect={field.onChange}
                      />
                    </PopoverContent>
                  </Popover>
                </Field>
              )}
            />

            <div className="relative">
              <FieldLabel className="mb-2">
                Search to Change VAT Service Code
              </FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  placeholder="Type code (e.g. S074.00) or name..."
                  value={vatSearch}
                  onChange={(e) => {
                    setVatSearch(e.target.value);
                    setIsVatDropdownOpen(true);
                  }}
                  onFocus={() => setIsVatDropdownOpen(true)}
                  onBlur={() =>
                    setTimeout(() => setIsVatDropdownOpen(false), 200)
                  }
                />
                <InputGroupAddon>
                  <Search className="text-muted-foreground size-4" />
                </InputGroupAddon>
              </InputGroup>

              {isVatDropdownOpen && (
                <div className="bg-background absolute z-50 mt-1 max-h-60 w-full overflow-y-auto rounded-md border shadow-lg">
                  {isVatCodesLoading ? (
                    <div className="text-muted-foreground flex items-center p-3 text-sm">
                      <Loader className="mr-2 size-4 animate-spin" />{" "}
                      Searching...
                    </div>
                  ) : vatCodesList.length > 0 ? (
                    vatCodesList.map((code: any) => (
                      <div
                        key={code._id}
                        className="hover:bg-muted cursor-pointer border-b p-3 transition-colors last:border-0"
                        onClick={() => handleVatCodeSelect(code)}
                      >
                        <div className="text-primary text-sm font-semibold">
                          {code.serviceCode}
                        </div>
                        <div className="text-muted-foreground mt-0.5 text-xs">
                          {code.serviceName} |{" "}
                          <span className="text-foreground font-medium">
                            VAT Rate: {code.vatRate}% | TDS Rate:{" "}
                            {code.sdRate ?? 0}%
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-muted-foreground p-3 text-sm">
                      No VAT Code found.
                    </div>
                  )}
                </div>
              )}
            </div>

            <Controller
              name="vatServiceCode"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid} className="hidden">
                  <InputGroupInput
                    id="vatServiceCode"
                    {...field}
                    value={field.value ?? ""}
                  />
                </Field>
              )}
            />

            <Controller
              name="supplyType"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplyType">
                    Supply Type <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    key={field.value}
                  >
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

            <Field
              className="col-span-full"
              data-invalid={Boolean(form.formState.errors.remark)}
            >
              <FieldLabel htmlFor="remark">Remark</FieldLabel>
              <Textarea
                id="remark"
                rows={3}
                placeholder="Add a remark (optional)"
                aria-invalid={Boolean(form.formState.errors.remark)}
                aria-describedby={
                  form.formState.errors.remark ? "remark-error" : undefined
                }
                {...form.register("remark")}
              />
              <FieldError
                id="remark-error"
                errors={[form.formState.errors.remark]}
              />
            </Field>
          </FieldGroup>

          <FieldGroup className="bg-background grid grid-cols-1 gap-4 rounded-lg border p-5 shadow-sm sm:grid-cols-2">
            <Field className="col-span-full">
              <FieldLabel className="text-primary text-lg font-semibold">
                Calculation Config
              </FieldLabel>
              <Separator className="my-2" />
            </Field>

            <Controller
              name="isMfgStd"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="isMfgStd">
                    Manufacturer / Standard?{" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Select
                    onValueChange={(val) => field.onChange(val === "true")}
                    value={field.value ? "true" : "false"}
                  >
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
                  <FieldLabel htmlFor="isIncludedInVat">
                    VAT Term (Inclusive?){" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Select
                    onValueChange={(val) => field.onChange(val === "true")}
                    value={field.value ? "true" : "false"}
                  >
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
                  <FieldLabel htmlFor="vatRate">
                    VAT Rate (Auto-filled){" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive bg-muted/20 has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      type="number"
                      placeholder="0"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                    <InputGroupAddon>
                      <Percent className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.error && (
                    <p className="text-destructive mt-1 text-xs">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />

            <Controller
              name="taxRate"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="taxRate">
                    Tax Rate (TDS, Auto-filled){" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      type="number"
                      placeholder="0"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                    <InputGroupAddon>
                      <Percent className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.error && (
                    <p className="text-destructive mt-1 text-xs">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />

            <Controller
              name="invoiceAmount"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="col-span-full mt-2"
                >
                  <FieldLabel htmlFor="invoiceAmount" className="text-base">
                    Total Invoice Value (৳){" "}
                    <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      type="number"
                      placeholder="0.00"
                      className="text-lg font-semibold"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => field.onChange(e.target.value)}
                    />
                    <InputGroupAddon>
                      <Receipt className="text-primary size-5" />
                    </InputGroupAddon>
                  </InputGroup>
                  {fieldState.error && (
                    <p className="text-destructive mt-1 text-xs">
                      {fieldState.error.message}
                    </p>
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </div>

        <div className="h-fit xl:sticky xl:top-6 xl:col-span-1 xl:self-start">
          <div className="border-primary/20 bg-primary/5 flex flex-col gap-4 rounded-xl border-2 p-6 shadow-md">
            <div className="text-primary border-primary/20 flex items-center gap-2 border-b pb-2">
              <Calculator className="size-5" />
              <h3 className="text-lg font-bold">Assessment Summary</h3>
            </div>

            <div className="space-y-4 pt-2">
              <div className="text-muted-foreground flex items-center justify-between text-sm font-medium">
                <span>Invoice Value:</span>
                <span className="text-foreground">
                  ৳ {Number(invoiceAmount || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded border border-yellow-400/50 bg-yellow-400/20 p-3">
                <span className="font-semibold text-yellow-800 dark:text-yellow-500">
                  VDS ({isIncludedInVat ? "Included" : "Excluded"}):
                </span>
                <span className="font-bold text-yellow-800 dark:text-yellow-500">
                  ৳ {Number(form.watch("vdsAmount") || 0).toFixed(2)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded border border-yellow-400/50 bg-yellow-400/20 p-3">
                <span className="font-semibold text-yellow-800 dark:text-yellow-500">
                  TDS:
                </span>
                <span className="font-bold text-yellow-800 dark:text-yellow-500">
                  ৳ {Number(form.watch("tdsAmount") || 0).toFixed(2)}
                </span>
              </div>

              <Separator className="border-primary/20 my-2" />

              <div className="bg-primary text-primary-foreground flex flex-col gap-1 rounded-lg p-4 shadow-inner">
                <span className="text-sm opacity-90">
                  Net Payable to Supplier
                </span>
                <span className="text-2xl font-bold tracking-tight">
                  ৳ {Number(form.watch("netPayableAmount") || 0).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Button
                type="submit"
                size="lg"
                className="text-md w-full"
                disabled={isPending || Number(invoiceAmount || 0) <= 0}
              >
                {isPending ? (
                  <>
                    <Loader className="mr-2 animate-spin" /> Updating...
                  </>
                ) : (
                  <>
                    <Check className="mr-2" /> Update Assessment
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => router.push("/vds-tds")}
              >
                <X className="mr-2 size-4" /> Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default VdsTdsEditForm;
