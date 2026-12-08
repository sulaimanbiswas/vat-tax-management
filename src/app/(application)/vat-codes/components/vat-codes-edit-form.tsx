"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";
import { IEditVatCodePayload } from "@/modules/vat-code/vat-code.interface";
import { updateVatCodeFormSchema } from "@/modules/vat-code/vat-code.validation";
import {
  fetchVatCodeById,
  updateVatCode as updateVatCodeService,
} from "@/services/vat-code.service";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgePercent,
  FileDigit,
  Loader,
  Percent,
  Tag,
  User,
  X,
} from "lucide-react";
import { useRouter } from "nextjs-toploader/app";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

const VatCodesEditForm = ({ userId }: { userId: string }) => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { data: vatCode, isLoading } = useQuery({
    queryKey: ["vatCodeById", userId],
    queryFn: () => fetchVatCodeById(userId),
  });

  const form = useForm<z.infer<typeof updateVatCodeFormSchema>>({
    resolver: zodResolver(updateVatCodeFormSchema),
    mode: "onTouched",
    defaultValues: {
      serviceCode: "",
      serviceName: "",
      section: "",
      description: "",
      vatRate: undefined,
      sdRate: undefined,
    },
    values: {
      serviceCode: vatCode?.data?.serviceCode || "",
      serviceName: vatCode?.data?.serviceName || "",
      section: vatCode?.data?.section || "",
      description: vatCode?.data?.description || "",
      vatRate: vatCode?.data?.vatRate ?? undefined,
      sdRate: vatCode?.data?.sdRate ?? undefined,
    },
  });

  const { mutate: updateVatCode, isPending } = useMutation({
    mutationFn: (payload: IEditVatCodePayload) =>
      updateVatCodeService(userId, payload),
    onSuccess: (data) => {
      toast.success(data?.message || "Vat code updated successfully", {
        description: "Vat code has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["vat-codes"] });
      queryClient.invalidateQueries({ queryKey: ["vatCodeById", userId] });

      router.push("/vat-codes");
      form.reset();
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to update vat code",
        {
          description: "An error occurred while updating the vat code.",
        },
      );
    },
  });

  const onSubmit = async (payload: z.infer<typeof updateVatCodeFormSchema>) => {
    const formattedPayload = {
      ...payload,
      vatRate: payload.vatRate ?? 0,
      sdRate: payload.sdRate ?? 0,
    };
    updateVatCode(formattedPayload);
  };

  if (isLoading) {
    return (
      <div className="flex h-40 w-full items-center justify-center">
        <Loader className="animate-spin" />
        <span className="ml-2">Loading...</span>
      </div>
    );
  }

  return (
    <form id="vat-codes-edit-form" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          name="serviceCode"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="serviceCode">Service Code</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="serviceCode"
                  placeholder="Enter service code"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <FileDigit />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Controller
          name="serviceName"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="serviceName">Service Name</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="serviceName"
                  placeholder="Enter service name"
                  {...field}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <Tag />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Controller
          name="section"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="section">Section</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  id="section"
                  placeholder="Enter section"
                  maxLength={100}
                  {...field}
                  value={field.value ?? ""}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <FileDigit />
                </InputGroupAddon>
              </InputGroup>
              {fieldState.error && (
                <p className="text-destructive text-xs">
                  {fieldState.error.message}
                </p>
              )}
            </Field>
          )}
        />
        <Controller
          name="vatRate"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="vatRate">VAT Rate</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="vatRate"
                  placeholder="Enter VAT rate"
                  {...field}
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(
                      event.target.value === ""
                        ? undefined
                        : event.target.valueAsNumber,
                    )
                  }
                  onFocus={(event) => {
                    if (field.value === 0) event.currentTarget.select();
                  }}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <Percent />
                </InputGroupAddon>
              </InputGroup>
            </Field>
          )}
        />

        <Controller
          name="sdRate"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="sdRate">TDS Rate</FieldLabel>
              <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                <InputGroupInput
                  id="sdRate"
                  placeholder="Enter TDS rate"
                  {...field}
                  type="number"
                  min={0}
                  max={100}
                  step="any"
                  value={field.value ?? ""}
                  onChange={(event) =>
                    field.onChange(
                      event.target.value === ""
                        ? undefined
                        : event.target.valueAsNumber,
                    )
                  }
                  onFocus={(event) => {
                    if (field.value === 0) event.currentTarget.select();
                  }}
                  aria-invalid={fieldState.invalid}
                />
                <InputGroupAddon>
                  <BadgePercent />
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
                <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:ring-primary data-invalid:**:data-[slot=input-group-control]:ring-destructive has-[[data-slot=input-group-control]:focus-visible]:ring-1">
                  <InputGroupTextarea
                    id="description"
                    placeholder="Enter description"
                    {...field}
                    aria-invalid={fieldState.invalid}
                  />
                </InputGroup>
              </Field>
            )}
          />
        </Field>
        <Separator className="col-span-full my-3" />
        <Field className="col-span-full flex w-full flex-col justify-start gap-2 sm:flex-row">
          <Button type="submit" className="w-full md:w-auto">
            {isPending ? (
              <>
                <Loader className="animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <User className="h-4 w-4" />
                Update VAT Code
              </>
            )}
          </Button>
          <Button
            type="button"
            className="w-full md:w-auto"
            variant="outline"
            onClick={() => {
              form.reset();
              router.push("/vat-codes");
            }}
          >
            <X /> Cancel
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
};

export default VatCodesEditForm;
