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
import { createSupplierZodSchema } from "@/modules/supplier/supplier.validation";
import { fetchSupplierById, updateSupplier } from "@/services/supplier.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  BriefcaseBusiness,
  FileText,
  Globe,
  Landmark,
  Loader,
  Mail,
  MapPin,
  Phone,
  User,
  X,
  Check,
  ChevronRight,
  ChevronLeft,
  Plus,
  Trash2,
} from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import React, { useState } from "react";
import {
  Controller,
  useFieldArray,
  useForm,
  type FieldError,
  type SubmitErrorHandler,
} from "react-hook-form";
import { toast } from "sonner";
import z from "zod";
import SupplierPsrFields from "./supplier-psr-fields";

const STEPS = [
  { id: 1, title: "Basic Info", description: "Company details" },
  { id: 2, title: "Address", description: "Location & billing" },
  { id: 3, title: "Legal & Finance", description: "Tax & terms" },
  { id: 4, title: "Bank & Notes", description: "Payment details" },
];

type SupplierFormValues = z.infer<typeof createSupplierZodSchema>;

const stepFields: readonly (readonly string[])[] = [
  [
    "companyName",
    "displayName",
    "website",
    "primaryPhone",
    "primaryEmail",
    "supplierType",
    "supplierCategory",
    "supplyType",
    "contactPersons",
  ],
  ["address"],
  [
    "binNumber",
    "tinNumber",
    "tradeLicenseNo",
    "psrSubmitted",
    "psrFinancialYear",
    "psrAssessmentYear",
    "paymentTerms",
    "currency",
    "creditLimit",
    "defaultVatRate",
    "defaultTaxRate",
  ],
  ["bankDetails", "notes"],
];

interface SuppliersEditFormProps {
  supplierId: string;
}

const SuppliersEditForm = ({ supplierId }: SuppliersEditFormProps) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);

  const { data: supplierResponse, isLoading: isFetching } = useQuery({
    queryKey: ["supplier", supplierId],
    queryFn: () => fetchSupplierById(supplierId),
    enabled: !!supplierId,
  });

  const supplierData = supplierResponse?.data;

  const defaultFormValues = {
    companyName: "",
    displayName: "",
    website: "",
    primaryPhone: "",
    primaryEmail: "",
    supplierType: "company" as any,
    supplierCategory: "local" as any,
    supplyType: "goods" as any,
    address: {
      billing: {
        addressLine1: "",
        cityOrUpazila: "",
        stateOrDistrict: "",
        postalCode: "",
        country: "Bangladesh",
      },
    },
    contactPersons: [
      {
        name: "",
        phone: "",
        email: "",
        designation: "",
        isPrimary: true,
      },
    ],
    binNumber: "",
    tinNumber: "",
    tradeLicenseNo: "",
    psrSubmitted: false,
    psrFinancialYear: "",
    paymentTerms: "",
    currency: "BDT",
    creditLimit: 0,
    defaultVatRate: 0,
    defaultTaxRate: 0,
    bankDetails: {
      bankName: "",
      branchName: "",
      accountName: "",
      accountNumber: "",
      routingNumber: "",
      swiftCode: "",
    },
    notes: "",
    status: "active" as "active" | "inactive",
  };

  const form = useForm<SupplierFormValues>({
    resolver: zodResolver(createSupplierZodSchema) as any,
    mode: "onTouched",
    defaultValues: defaultFormValues,
    values: supplierData
      ? {
          ...defaultFormValues,
          ...supplierData,
          status: supplierData.status || "active",
          psrFinancialYear: supplierData.psrSubmitted
            ? (supplierData.psrFinancialYear ?? "")
            : "",
          bankDetails: {
            ...defaultFormValues.bankDetails,
            ...(supplierData.bankDetails || {}),
          },
          address: {
            billing: {
              ...defaultFormValues.address.billing,
              ...(supplierData.address?.billing || {}),
            },
          },
        }
      : defaultFormValues,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "contactPersons",
  });

  const { mutate: editSupplier, isPending } = useMutation({
    mutationFn: (payload: any) => updateSupplier(supplierId, payload),
    onSuccess: (data) => {
      toast.success(data?.message || "Supplier updated successfully", {
        description: "The supplier information has been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["suppliers"] });
      queryClient.invalidateQueries({ queryKey: ["supplier", supplierId] });
      router.push("/suppliers");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to update supplier",
        {
          description: "An error occurred while updating the supplier.",
        },
      );
    },
  });

  const { dirtyFields } = form.formState;

  const onSubmit = (data: SupplierFormValues) => {
    if (isPending || !supplierData) return;
    const { psrSubmitted, psrFinancialYear, ...supplierFields } = data;
    const payload = {
      ...supplierFields,
      ...(dirtyFields.psrSubmitted || dirtyFields.psrFinancialYear
        ? { psrSubmitted, psrFinancialYear }
        : {}),
      primaryEmail: data.primaryEmail === "" ? undefined : data.primaryEmail,
      website: data.website === "" ? undefined : data.website,
      bankDetails:
        data.bankDetails?.accountNumber === "" ? undefined : data.bankDetails,
    };
    editSupplier(payload);
  };

  const onInvalid: SubmitErrorHandler<SupplierFormValues> = (errors) => {
    const invalidFields = Object.keys(errors);
    const stepIndex = stepFields.findIndex((fields) =>
      fields.some((field) => invalidFields.includes(field)),
    );
    if (stepIndex >= 0) {
      setCurrentStep(STEPS[stepIndex].id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    const psrError = (
      errors as typeof errors & { psrAssessmentYear?: FieldError }
    ).psrAssessmentYear;
    if (psrError?.message)
      form.setError("psrFinancialYear", { message: psrError.message });
    toast.error(
      stepIndex >= 0
        ? `Check the highlighted fields in ${STEPS[stepIndex].title} before saving.`
        : "Some saved supplier details are invalid. Review the supplier information before saving.",
    );
  };

  const handleNext = async (e?: React.MouseEvent) => {
    e?.preventDefault();
    let fieldsToValidate: any[] = [];

    if (currentStep === 1) {
      fieldsToValidate = [
        "companyName",
        "primaryPhone",
        "primaryEmail",
        "supplierType",
        "supplierCategory",
        "supplyType",
        "contactPersons",
      ];
    } else if (currentStep === 2) {
      fieldsToValidate = [
        "address.billing.addressLine1",
        "address.billing.cityOrUpazila",
        "address.billing.stateOrDistrict",
        "address.billing.country",
        "address.billing.postalCode",
      ];
    } else if (currentStep === 3) {
      fieldsToValidate = [
        "binNumber",
        "tinNumber",
        "tradeLicenseNo",
        "psrFinancialYear",
        "paymentTerms",
        "currency",
        "creditLimit",
        "defaultVatRate",
        "defaultTaxRate",
      ];
    }

    const isValid = await form.trigger(fieldsToValidate);

    if (isValid) {
      setCurrentStep((prev) => Math.min(prev + 1, STEPS.length));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (isFetching) {
    return (
      <div className="flex w-full items-center justify-center p-12">
        <Loader className="text-primary size-8 animate-spin" />
        <span className="text-muted-foreground ml-3 text-lg">
          Loading supplier data...
        </span>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-10 px-2 sm:px-6">
        <div className="relative flex w-full items-center justify-between">
          <div className="bg-muted absolute top-1/2 left-0 h-1 w-full -translate-y-1/2 rounded-full">
            <div
              className="bg-primary h-full rounded-full transition-all duration-300"
              style={{
                width: `${((currentStep - 1) / (STEPS.length - 1)) * 100}%`,
              }}
            />
          </div>

          {STEPS.map((step) => (
            <div
              key={step.id}
              className="group relative z-10 flex flex-col items-center"
            >
              <div
                className={`bg-background flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all duration-300 ${
                  currentStep > step.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : currentStep === step.id
                      ? "border-primary text-primary shadow-sm"
                      : "border-muted text-muted-foreground"
                }`}
              >
                {currentStep > step.id ? (
                  <Check className="size-5" />
                ) : (
                  <span className="text-sm font-semibold">{step.id}</span>
                )}
              </div>
              <div className="absolute top-12 flex w-max flex-col items-center text-center">
                <span
                  className={`text-sm font-semibold transition-colors ${
                    currentStep >= step.id
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {step.title}
                </span>
                <span className="text-muted-foreground hidden text-xs sm:block">
                  {step.description}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Separator className="mt-16 mb-8" />

      <form
        id="suppliers-edit-form"
        onSubmit={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
            e.preventDefault();
          }
        }}
      >
        <div
          className={
            currentStep === 1
              ? "animate-in fade-in slide-in-from-right-4 block duration-500"
              : "hidden"
          }
        >
          <h3 className="mb-4 text-lg font-semibold">Basic Information</h3>
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Controller
              name="companyName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="companyName">
                    Company Name <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="companyName"
                      placeholder="e.g. Acme Corp"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <Building2 className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="displayName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="displayName">Display Name</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="displayName"
                      placeholder="e.g. Acme Corp"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <Building2 className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="primaryPhone"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="primaryPhone">
                    Primary Phone <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="primaryPhone"
                      placeholder="Company phone number"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <Phone className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="primaryEmail"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="primaryEmail">Primary Email</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="primaryEmail"
                      placeholder="contact@company.com"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <Mail className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="website"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="website">Website</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="website"
                      placeholder="https://www.company.com"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <Globe className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="supplierType"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplierType">
                    Supplier Type <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger
                      id="supplierType"
                      className={fieldState.invalid ? "border-destructive" : ""}
                    >
                      <SelectValue placeholder="Select Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="company">Company</SelectItem>
                        <SelectItem value="individual">
                          Individual / Freelancer
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="supplierCategory"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplierCategory">
                    Category <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger
                      id="supplierCategory"
                      className={fieldState.invalid ? "border-destructive" : ""}
                    >
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="local">Local (Domestic)</SelectItem>
                        <SelectItem value="foreign">
                          Foreign (International)
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="supplyType"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="supplyType">
                    Supply Nature <span className="text-destructive">*</span>
                  </FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger
                      id="supplyType"
                      className={fieldState.invalid ? "border-destructive" : ""}
                    >
                      <SelectValue placeholder="Select Nature" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="goods">Goods / Products</SelectItem>
                        <SelectItem value="services">Services</SelectItem>
                        <SelectItem value="both">Both</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />

            <Separator className="col-span-full my-2" />
            <div className="col-span-full flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold">Contact Persons</h3>
                <p className="text-muted-foreground text-xs">
                  Add one or more contact persons for this supplier.
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  append({
                    name: "",
                    phone: "",
                    email: "",
                    designation: "",
                    isPrimary: false,
                  })
                }
              >
                <Plus className="mr-1 size-4" /> Add Person
              </Button>
            </div>

            {fields.map((item, index) => (
              <div
                key={item.id}
                className="bg-muted/10 relative col-span-full grid grid-cols-1 items-end gap-4 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                <Controller
                  name={`contactPersons.${index}.name`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>
                        Name <span className="text-destructive">*</span>
                      </FieldLabel>
                      <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                        <InputGroupInput
                          placeholder="Person's name"
                          {...field}
                          aria-invalid={fieldState.invalid}
                        />
                        <InputGroupAddon>
                          <User className="size-4" />
                        </InputGroupAddon>
                      </InputGroup>
                    </Field>
                  )}
                />

                <Controller
                  name={`contactPersons.${index}.phone`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>
                        Phone <span className="text-destructive">*</span>
                      </FieldLabel>
                      <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                        <InputGroupInput
                          placeholder="Phone number"
                          {...field}
                          aria-invalid={fieldState.invalid}
                        />
                        <InputGroupAddon>
                          <Phone className="size-4" />
                        </InputGroupAddon>
                      </InputGroup>
                    </Field>
                  )}
                />

                <Controller
                  name={`contactPersons.${index}.designation`}
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel>Designation</FieldLabel>
                      <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                        <InputGroupInput
                          placeholder="e.g. Manager"
                          {...field}
                          aria-invalid={fieldState.invalid}
                        />
                        <InputGroupAddon>
                          <BriefcaseBusiness className="size-4" />
                        </InputGroupAddon>
                      </InputGroup>
                    </Field>
                  )}
                />

                <div className="flex items-center gap-2">
                  <Controller
                    name={`contactPersons.${index}.email`}
                    control={form.control}
                    render={({ field, fieldState }) => (
                      <Field
                        className="w-full"
                        data-invalid={fieldState.invalid}
                      >
                        <FieldLabel>Email</FieldLabel>
                        <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                          <InputGroupInput
                            placeholder="Email address"
                            {...field}
                            aria-invalid={fieldState.invalid}
                          />
                        </InputGroup>
                      </Field>
                    )}
                  />
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="mt-6 shrink-0"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </FieldGroup>
        </div>

        <div
          className={
            currentStep === 2
              ? "animate-in fade-in slide-in-from-right-4 block duration-500"
              : "hidden"
          }
        >
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
            <Controller
              name="address.billing.addressLine1"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="sm:col-span-2"
                >
                  <FieldLabel htmlFor="addressLine1">
                    Street Address <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="addressLine1"
                      placeholder="House/Road/Village name"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <MapPin className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="address.billing.cityOrUpazila"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="city">
                    City / Upazila <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="city"
                      placeholder="City or Upazila"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="address.billing.stateOrDistrict"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="district">
                    State / District <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="district"
                      placeholder="State or District"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="address.billing.country"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="country">
                    Country <span className="text-destructive">*</span>
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="country"
                      placeholder="Country name"
                      {...field}
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon>
                      <Globe className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="address.billing.postalCode"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="postalCode">
                    Postal / Zip Code
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="postalCode"
                      placeholder="e.g. 1200"
                      {...field}
                    />
                  </InputGroup>
                </Field>
              )}
            />
          </FieldGroup>
        </div>

        <div
          className={
            currentStep === 3
              ? "animate-in fade-in slide-in-from-right-4 block duration-500"
              : "hidden"
          }
        >
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-2">
            <Controller
              name="binNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="binNumber">BIN Number</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="binNumber"
                      placeholder="BIN Number"
                      {...field}
                    />
                    <InputGroupAddon>
                      <FileText className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="tinNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tinNumber">TIN Number</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="tinNumber"
                      placeholder="TIN Number"
                      {...field}
                    />
                    <InputGroupAddon>
                      <FileText className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="tradeLicenseNo"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="tradeLicenseNo">
                    Trade License No.
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="tradeLicenseNo"
                      placeholder="Trade License"
                      {...field}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <SupplierPsrFields form={form} />

            <Separator className="col-span-full my-2" />

            <Controller
              name="paymentTerms"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="paymentTerms">Payment Terms</FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="paymentTerms">
                      <SelectValue placeholder="Select terms" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="Net 15">Net 15</SelectItem>
                        <SelectItem value="Net 30">Net 30</SelectItem>
                        <SelectItem value="Net 45">Net 45</SelectItem>
                        <SelectItem value="Net 60">Net 60</SelectItem>
                        <SelectItem value="Cash on Delivery">
                          Cash on Delivery
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="currency"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="currency">Currency</FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id="currency">
                      <SelectValue placeholder="Select currency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="BDT">BDT (৳)</SelectItem>
                        <SelectItem value="USD">USD ($)</SelectItem>
                        <SelectItem value="EUR">EUR (€)</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />

            <Controller
              name="creditLimit"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="creditLimit">Credit Limit</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="creditLimit"
                      type="number"
                      placeholder="0.00"
                      value={field.value || ""}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="defaultVatRate"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="defaultVatRate">
                    Default VAT Rate
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="defaultVatRate"
                      type="number"
                      placeholder="0.00"
                      value={field.value || ""}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="defaultTaxRate"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="defaultTaxRate">
                    Default Tax Rate
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="defaultTaxRate"
                      type="number"
                      placeholder="0.00"
                      value={field.value || ""}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  </InputGroup>
                </Field>
              )}
            />
          </FieldGroup>
        </div>

        <div
          className={
            currentStep === 4
              ? "animate-in fade-in slide-in-from-right-4 block duration-500"
              : "hidden"
          }
        >
          <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Controller
              name="bankDetails.bankName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="bankName">Bank Name</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="bankName"
                      placeholder="e.g. City Bank"
                      {...field}
                    />
                    <InputGroupAddon>
                      <Landmark className="size-4" />
                    </InputGroupAddon>
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="bankDetails.accountName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="accountName">Account Name</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="accountName"
                      placeholder="Account Holder Name"
                      {...field}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="bankDetails.accountNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="accountNumber">
                    Account Number
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="accountNumber"
                      placeholder="Account Number"
                      {...field}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="bankDetails.branchName"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="branchName">Branch Name</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="branchName"
                      placeholder="Branch Name"
                      {...field}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="bankDetails.routingNumber"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="routingNumber">
                    Routing Number
                  </FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="routingNumber"
                      placeholder="For local transfers"
                      {...field}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Controller
              name="bankDetails.swiftCode"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="swiftCode">SWIFT Code</FieldLabel>
                  <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                    <InputGroupInput
                      id="swiftCode"
                      placeholder="For international"
                      {...field}
                    />
                  </InputGroup>
                </Field>
              )}
            />

            <Separator className="col-span-full my-2" />

            <Controller
              name="notes"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="col-span-full"
                >
                  <FieldLabel htmlFor="notes">Internal Notes</FieldLabel>
                  <Textarea
                    {...field}
                    id="notes"
                    placeholder="Any specific instructions or notes about this supplier..."
                    className="focus-visible:ring-primary h-auto max-h-24 min-h-20 resize-none focus-visible:ring-1"
                  />
                </Field>
              )}
            />
          </FieldGroup>
        </div>

        <Separator className="col-span-full my-6" />

        <div className="flex w-full flex-wrap items-center justify-between gap-3 pb-6">
          <Button
            type="button"
            variant="outline"
            className="min-w-30"
            disabled={isPending}
            onClick={() => {
              if (currentStep === 1) {
                form.reset();
                router.push("/suppliers");
              } else {
                handlePrev();
              }
            }}
          >
            {currentStep === 1 ? (
              <X className="size-4" />
            ) : (
              <ChevronLeft className="size-4" />
            )}
            {currentStep === 1 ? "Cancel" : "Previous"}
          </Button>

          <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant={currentStep < STEPS.length ? "outline" : "default"}
              disabled={isPending || !supplierData}
              onClick={form.handleSubmit(onSubmit, onInvalid)}
            >
              {isPending ? (
                <>
                  <Loader className="size-4 animate-spin" /> Updating...
                </>
              ) : (
                <>
                  <Check className="size-4" /> Save and Close
                </>
              )}
            </Button>
            {currentStep < STEPS.length && (
              <Button type="button" onClick={handleNext} disabled={isPending}>
                Next Step <ChevronRight className="size-4" />
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

export default SuppliersEditForm;
