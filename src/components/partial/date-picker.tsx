"use client";

import { format, isValid, parseISO } from "date-fns";
import { CalendarIcon, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  id: string;
  label: string;
  value?: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  error?: string;
  className?: string;
}

const parseDateValue = (value?: string | null) => {
  if (!value) return undefined;

  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : undefined;
};

export function DatePicker({
  id,
  label,
  value,
  onChange,
  placeholder = "Pick a date",
  required,
  disabled,
  error,
  className,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseDateValue(value);
  const currentYear = new Date().getFullYear();

  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            aria-invalid={Boolean(error)}
            className={cn(
              "w-full justify-start text-left font-normal",
              !selectedDate && "text-muted-foreground",
              error &&
                "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/20",
            )}
          >
            <CalendarIcon className="size-4 opacity-70" />
            {selectedDate ? format(selectedDate, "PPP") : placeholder}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            defaultMonth={selectedDate}
            selected={selectedDate}
            onSelect={(date) => {
              onChange(date ? format(date, "yyyy-MM-dd") : "");
              setOpen(false);
            }}
            startMonth={new Date(1900, 0)}
            endMonth={new Date(currentYear + 20, 11)}
          />
          {selectedDate && (
            <div className="border-t p-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-center"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                <X className="size-4" />
                Clear date
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}
