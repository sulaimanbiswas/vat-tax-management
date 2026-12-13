"use client";

import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { createSupplierZodSchema } from "@/modules/supplier/supplier.validation";
import { Controller, useWatch, type UseFormReturn } from "react-hook-form";
import type { z } from "zod";

export default function SupplierPsrFields({
  form,
}: {
  form: UseFormReturn<z.infer<typeof createSupplierZodSchema>>;
}) {
  const submitted = useWatch({
    name: "psrSubmitted",
    control: form.control,
  });

  return (
    <div className="grid content-start gap-4">
      <Controller
        name="psrSubmitted"
        control={form.control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="psrSubmitted">PSR Submit</FieldLabel>
            <Select
              value={field.value ? "yes" : "no"}
              onValueChange={(value) => {
                field.onChange(value === "yes");
                if (value === "no") {
                  form.setValue("psrFinancialYear", "", { shouldDirty: true });
                  form.clearErrors("psrFinancialYear");
                }
              }}
            >
              <SelectTrigger
                id="psrSubmitted"
                ref={field.ref}
                onBlur={field.onBlur}
                className="w-full"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="yes">Yes</SelectItem>
                <SelectItem value="no">No</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        )}
      />

      {submitted && (
        <Controller
          name="psrFinancialYear"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="psrFinancialYear">
                PSR Assessment Year <span className="text-destructive">*</span>
              </FieldLabel>
              <Input
                {...field}
                id="psrFinancialYear"
                value={field.value ?? ""}
                placeholder="e.g. 2026-27"
                aria-required="true"
                aria-invalid={fieldState.invalid}
                aria-describedby={
                  fieldState.error ? "psrFinancialYear-error" : undefined
                }
              />
              <FieldError
                id="psrFinancialYear-error"
                errors={[fieldState.error]}
              />
            </Field>
          )}
        />
      )}
    </div>
  );
}
