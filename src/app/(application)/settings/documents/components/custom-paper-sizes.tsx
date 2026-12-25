"use client";

import { Plus, Save, Trash2 } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  marginEdges,
  maxPaperMargin,
  uniformPaperMargins,
  type CustomPaperSize,
} from "@/lib/paper-sizes";
import type { DocumentSettingsPayload } from "@/modules/document-settings/document-settings.validation";

const maxCustomSizes = 20;

export function CustomPaperSizes({
  form,
  canEdit,
  sizes,
  saving,
  saveDisabled,
}: {
  form: UseFormReturn<DocumentSettingsPayload>;
  canEdit: boolean;
  sizes: CustomPaperSize[];
  saving: boolean;
  saveDisabled: boolean;
}) {
  const {
    control,
    register,
    getValues,
    setValue,
    formState: { errors },
  } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: "printing.customPaperSizes",
    keyName: "fieldKey",
  });
  const sizeErrors = errors.printing?.customPaperSizes;
  const add = () =>
    append(
      {
        id: crypto.randomUUID(),
        name: "",
        widthMm: 210,
        heightMm: 297,
        margins: uniformPaperMargins(10),
      },
      { focusName: `printing.customPaperSizes.${fields.length}.name` },
    );

  return (
    <div className="space-y-4 sm:col-span-2 lg:col-span-3">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
        <div>
          <h3 className="font-medium">Custom paper sizes</h3>
          <p className="text-muted-foreground text-sm">
            Enter a name and save your changes to use the size in Print and
            Download PDF.
          </p>
        </div>
        {canEdit && (
          <Button
            type="button"
            variant="outline"
            onClick={add}
            disabled={fields.length >= maxCustomSizes}
          >
            <Plus className="size-4" /> Add size
          </Button>
        )}
      </div>
      {sizeErrors?.message && (
        <p role="alert" className="text-destructive text-sm">
          {sizeErrors.message}
        </p>
      )}
      {sizeErrors?.root?.message && (
        <p role="alert" className="text-destructive text-sm">
          {sizeErrors.root.message}
        </p>
      )}
      {fields.map((field, index) => {
        const path = `printing.customPaperSizes.${index}` as const;
        const errors = sizeErrors?.[index];
        return (
          <fieldset
            key={field.fieldKey}
            className="space-y-3 rounded-lg border p-4"
            disabled={!canEdit}
          >
            <legend className="px-1 text-sm font-medium">
              {sizes[index]?.name.trim() || "New paper size"}
            </legend>
            <input type="hidden" {...register(`${path}.id`)} />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="col-span-2 space-y-1.5 sm:col-span-1">
                <Label htmlFor={`${field.fieldKey}-name`}>Name</Label>
                <Input
                  id={`${field.fieldKey}-name`}
                  placeholder="e.g. Office certificate"
                  maxLength={60}
                  required
                  {...register(`${path}.name`)}
                />
                {errors?.name && (
                  <p className="text-destructive text-xs">
                    {errors.name.message}
                  </p>
                )}
              </div>
              {(["widthMm", "heightMm"] as const).map((dimension) => (
                <div className="space-y-1.5" key={dimension}>
                  <Label htmlFor={`${field.fieldKey}-${dimension}`}>
                    {dimension === "widthMm" ? "Width (mm)" : "Height (mm)"}
                  </Label>
                  <Input
                    type="number"
                    min={70}
                    max={600}
                    step="any"
                    id={`${field.fieldKey}-${dimension}`}
                    {...register(`${path}.${dimension}`, {
                      valueAsNumber: true,
                    })}
                  />
                  {errors?.[dimension] && (
                    <p className="text-destructive text-xs">
                      {errors[dimension].message}
                    </p>
                  )}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {marginEdges.map((edge) => (
                <div key={edge} className="space-y-1.5">
                  <Label
                    className="capitalize"
                    htmlFor={`${field.fieldKey}-${edge}`}
                  >
                    {edge} margin (mm)
                  </Label>
                  <Input
                    type="number"
                    min={0}
                    max={maxPaperMargin}
                    step="any"
                    id={`${field.fieldKey}-${edge}`}
                    {...register(`${path}.margins.${edge}`, {
                      valueAsNumber: true,
                    })}
                  />
                  {errors?.margins?.[edge] && (
                    <p className="text-destructive text-xs">
                      {errors.margins[edge].message}
                    </p>
                  )}
                </div>
              ))}
            </div>
            {errors?.margins?.message && (
              <p className="text-destructive text-sm">
                {errors.margins.message}
              </p>
            )}
            {canEdit && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (getValues("printing.customPaperSizeId") === field.id)
                    setValue("printing.customPaperSizeId", undefined, {
                      shouldDirty: true,
                    });
                  remove(index);
                }}
              >
                <Trash2 className="size-4" /> Remove size
              </Button>
            )}
          </fieldset>
        );
      })}
      {canEdit && (fields.length > 0 || !saveDisabled) && (
        <Button type="submit" disabled={saveDisabled || saving}>
          <Save className="size-4" />
          {saving ? "Saving…" : "Save changes"}
        </Button>
      )}
    </div>
  );
}
