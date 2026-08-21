"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { DateRange } from "react-day-picker";
import { format, subMonths } from "date-fns";
import { CalendarIcon, ChevronDown, Filter, FunnelX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card } from "@/components/ui/card";
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Field, FieldLabel } from "@/components/ui/field";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";
import { fetchSuppliers } from "@/services/supplier.service";
import { fetchVatCodes } from "@/services/vat-code.service";

interface VdsTdsFilterProps {
    date: DateRange | undefined;
    setDate: (val: DateRange | undefined) => void;
    supplierId: string | null;
    setSupplierId: (val: string | null) => void;
    vatCodeId: string | null;
    setVatCodeId: (val: string | null) => void;
    supplyType: string | null;
    setSupplyType: (val: string | null) => void;
    status: string | null;
    setStatus: (val: string | null) => void;
    onClearFilters: () => void;
}

type FilterOption = {
    label: string;
    value: string;
};

const VdsTdsFilter = ({
    date,
    setDate,
    supplierId,
    setSupplierId,
    vatCodeId,
    setVatCodeId,
    supplyType,
    setSupplyType,
    status,
    setStatus,
    onClearFilters,
}: VdsTdsFilterProps) => {
    const isMobile = useIsMobile();
    const [open, setOpen] = useState(true);
    const [supplierInputValue, setSupplierInputValue] = useState("");
    const [supplierSearchTerm, setSupplierSearchTerm] = useState("");
    const [vatCodeInputValue, setVatCodeInputValue] = useState("");
    const [vatCodeSearchTerm, setVatCodeSearchTerm] = useState("");

    const { data: suppliersData, isLoading: isSuppliersLoading } = useQuery({
        queryKey: ["suppliers-filter", supplierSearchTerm],
        queryFn: () =>
            fetchSuppliers({ searchTerm: supplierSearchTerm, limit: 20 }),
        staleTime: 30_000,
    });

    const { data: vatCodesData, isLoading: isVatCodesLoading } = useQuery({
        queryKey: ["vat-codes-filter", vatCodeSearchTerm],
        queryFn: () =>
            fetchVatCodes({ searchTerm: vatCodeSearchTerm, limit: 20 }),
        staleTime: 30_000,
    });

    const supplierItems: FilterOption[] = (suppliersData?.data ?? []).map(
        (supplier) => ({
            label: supplier.companyName,
            value: String(supplier._id),
        }),
    );

    const vatCodeItems: FilterOption[] = (vatCodesData?.data ?? []).map(
        (code) => {
            const vatCode = code as {
                _id?: string;
                id?: string;
                serviceCode?: string;
                serviceName?: string;
            };

            return {
                label: `${vatCode.serviceCode ?? ""} - ${vatCode.serviceName ?? ""}`,
                value: vatCode._id ?? vatCode.id ?? "",
            };
        },
    );

    const handleSupplierValueChange = (value: string | null) => {
        const nextValue = value || null;
        setSupplierId(nextValue);

        if (!nextValue) {
            setSupplierInputValue("");
            setSupplierSearchTerm("");
            return;
        }

        const selected = supplierItems.find((item) => item.value === nextValue);
        if (selected) {
            setSupplierInputValue(selected.label);
        }

        setSupplierSearchTerm("");
    };

    const handleVatCodeValueChange = (value: string | null) => {
        const nextValue = value || null;
        setVatCodeId(nextValue);

        if (!nextValue) {
            setVatCodeInputValue("");
            setVatCodeSearchTerm("");
            return;
        }

        const selected = vatCodeItems.find((item) => item.value === nextValue);
        if (selected) {
            setVatCodeInputValue(selected.label);
        }

        setVatCodeSearchTerm("");
    };

    const handleClearAllFilters = () => {
        setSupplierInputValue("");
        setSupplierSearchTerm("");
        setVatCodeInputValue("");
        setVatCodeSearchTerm("");
        onClearFilters();
    };

    const hasActiveFilters = Boolean(
        date?.from || supplierId || vatCodeId || supplyType || status,
    );

    return (
        <Card className="border-border bg-card mb-4 w-full overflow-hidden shadow-sm transition-all duration-200">
            <Collapsible open={open} onOpenChange={setOpen}>
                <CollapsibleTrigger asChild>
                    <div className="group bg-muted/30 hover:bg-muted/50 flex w-full cursor-pointer items-center justify-between px-5 py-4 transition-colors select-none">
                        <div className="flex items-center gap-2.5">
                            <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-md">
                                <Filter className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-semibold tracking-tight">
                                Filter & Analytics
                            </span>

                            {hasActiveFilters && !open && (
                                <span className="bg-primary/10 text-primary ml-2 rounded-full px-2 py-0.5 text-[10px] font-medium">
                                    Active
                                </span>
                            )}
                        </div>

                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0 rounded-full"
                            tabIndex={-1}
                        >
                            <ChevronDown
                                className={cn(
                                    "text-muted-foreground h-4 w-4 transition-transform duration-200",
                                    open && "rotate-180",
                                )}
                            />
                        </Button>
                    </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                    <div className="border-border/50 bg-card border-t p-5">
                        <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-2 xl:grid-cols-5">
                            {/* Supplier Filter */}
                            <Field className="w-full">
                                <FieldLabel htmlFor="supplier-select">Supplier</FieldLabel>
                                <div className="relative">
                                    <Combobox
                                        items={supplierItems}
                                        value={supplierId ?? ""}
                                        onValueChange={handleSupplierValueChange}
                                    >
                                        <ComboboxInput
                                            id="supplier-select"
                                            placeholder="Search supplier..."
                                            value={supplierInputValue}
                                            onChange={(event) => {
                                                const value = event.target.value;
                                                setSupplierInputValue(value);
                                                setSupplierSearchTerm(value);

                                                if (supplierId) {
                                                    setSupplierId(null);
                                                }
                                            }}
                                        />
                                        <ComboboxContent>
                                            <ComboboxEmpty>
                                                {isSuppliersLoading
                                                    ? "Searching..."
                                                    : "No suppliers found."}
                                            </ComboboxEmpty>
                                            <ComboboxList>
                                                {(item: FilterOption) => (
                                                    <ComboboxItem
                                                        key={item.value}
                                                        value={item.value}
                                                        onSelect={() => {
                                                            setSupplierId(item.value);
                                                            setSupplierInputValue(item.label);
                                                            setSupplierSearchTerm("");
                                                        }}
                                                    >
                                                        {item.label}
                                                    </ComboboxItem>
                                                )}
                                            </ComboboxList>
                                        </ComboboxContent>
                                    </Combobox>
                                </div>
                            </Field>

                            {/* VAT Code Filter */}
                            <Field className="w-full">
                                <FieldLabel htmlFor="vat-code-select">VAT Code</FieldLabel>
                                <div className="relative">
                                    <Combobox
                                        items={vatCodeItems}
                                        value={vatCodeId ?? ""}
                                        onValueChange={handleVatCodeValueChange}
                                    >
                                        <ComboboxInput
                                            id="vat-code-select"
                                            placeholder="Search code..."
                                            value={vatCodeInputValue}
                                            onChange={(event) => {
                                                const value = event.target.value;
                                                setVatCodeInputValue(value);
                                                setVatCodeSearchTerm(value);

                                                if (vatCodeId) {
                                                    setVatCodeId(null);
                                                }
                                            }}
                                        />
                                        <ComboboxContent>
                                            <ComboboxEmpty>
                                                {isVatCodesLoading ? "Searching..." : "No codes found."}
                                            </ComboboxEmpty>
                                            <ComboboxList>
                                                {(item: FilterOption) => (
                                                    <ComboboxItem
                                                        key={item.value}
                                                        value={item.value}
                                                        onSelect={() => {
                                                            setVatCodeId(item.value);
                                                            setVatCodeInputValue(item.label);
                                                            setVatCodeSearchTerm("");
                                                        }}
                                                    >
                                                        {item.label}
                                                    </ComboboxItem>
                                                )}
                                            </ComboboxList>
                                        </ComboboxContent>
                                    </Combobox>
                                </div>
                            </Field>

                            {/* Supply Type Filter */}
                            <Field className="w-full">
                                <FieldLabel htmlFor="supplyType">Supply Type</FieldLabel>
                                <Select
                                    value={supplyType ?? "all"}
                                    onValueChange={(value) =>
                                        setSupplyType(value === "all" ? null : value)
                                    }
                                >
                                    <SelectTrigger id="supplyType" className="h-10">
                                        <SelectValue placeholder="All Types" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Types</SelectItem>
                                        <SelectItem value="goods">Goods</SelectItem>
                                        <SelectItem value="services">Services</SelectItem>
                                    </SelectContent>
                                </Select>
                            </Field>

                            {/* Status Filter */}
                            <Field className="w-full">
                                <FieldLabel htmlFor="status">Status</FieldLabel>
                                <Select
                                    value={status ?? "all"}
                                    onValueChange={(value) =>
                                        setStatus(value === "all" ? null : value)
                                    }
                                >
                                    <SelectTrigger id="status" className="h-10">
                                        <SelectValue placeholder="All Status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Status</SelectItem>
                                        <SelectItem value="draft">Draft</SelectItem>
                                        <SelectItem value="finalized">Finalized</SelectItem>
                                        <SelectItem value="cancelled">Cancelled</SelectItem>
                                    </SelectContent>
                                </Select>
                            </Field>

                            {/* Date Range Filter */}
                            <Field className="w-full">
                                <FieldLabel htmlFor="date">Date Range</FieldLabel>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button
                                            id="date"
                                            type="button"
                                            variant="outline"
                                            className={cn(
                                                "h-8 w-full justify-start text-left font-normal transition-colors",
                                                !date && "text-muted-foreground",
                                            )}
                                        >
                                            <CalendarIcon className="h-4 w-4 opacity-70" />
                                            {date?.from ? (
                                                date.to ? (
                                                    <>
                                                        {format(date.from, "LLL dd, y")} -{" "}
                                                        {format(date.to, "LLL dd, y")}
                                                    </>
                                                ) : (
                                                    format(date.from, "LLL dd, y")
                                                )
                                            ) : (
                                                <span>Select period</span>
                                            )}
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="end">
                                        <Calendar
                                            mode="range"
                                            defaultMonth={
                                                isMobile ? new Date() : subMonths(new Date(), 1)
                                            }
                                            selected={date}
                                            onSelect={setDate}
                                            numberOfMonths={isMobile ? 1 : 2}
                                        />
                                    </PopoverContent>
                                </Popover>
                            </Field>
                        </div>

                        {hasActiveFilters && (
                            <div className="mt-5 flex items-center justify-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleClearAllFilters}
                                    className="text-muted-foreground hover:text-foreground h-9 w-full px-3 text-xs md:w-auto"
                                >
                                    <FunnelX className="size-4" /> Clear All Filters
                                </Button>
                            </div>
                        )}
                    </div>
                </CollapsibleContent>
            </Collapsible>
        </Card>
    );
};

export default VdsTdsFilter;