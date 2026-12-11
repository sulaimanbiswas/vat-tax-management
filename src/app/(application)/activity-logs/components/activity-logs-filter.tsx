"use client";

import { PERMISSIONS } from "@/constants/permission";
import { usePermission } from "@/hooks/use-permission";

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
import { useIsMobile } from "@/hooks/use-mobile";
import { format, subMonths } from "date-fns";
import {
  CalendarIcon,
  ChevronDown,
  Filter,
  FunnelX,
  SearchIcon,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { DateRange } from "react-day-picker";
import { cn } from "@/lib/utils";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { fetchUsers } from "@/services/user.service";

interface ActivityLogsFilterProps {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  date: DateRange | undefined;
  setDate: (val: DateRange | undefined) => void;
  userId: string | null;
  setUserId: (val: string | null) => void;
  action: string | null;
  setAction: (val: string | null) => void;
  status: string | null;
  setStatus: (val: string | null) => void;
  onClearFilters: () => void;
}

const ActivityLogsFilter = ({
  searchTerm,
  setSearchTerm,
  date,
  setDate,
  userId,
  setUserId,
  action,
  setAction,
  status,
  setStatus,
  onClearFilters,
}: ActivityLogsFilterProps) => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(true);
  const [userMap, setUserMap] = useState<Record<string, string>>({});

  const [userSearchTerm, setUserSearchTerm] = useState("");
  const [debouncedUserSearch, setDebouncedUserSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedUserSearch(userSearchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [userSearchTerm]);

  const { hasPermission } = usePermission();
  const canFilterUsers =
    hasPermission([PERMISSIONS.READ_ALL_ACTIVITY_LOG]) &&
    hasPermission([PERMISSIONS.READ_USER]);
  const { data: usersData, isLoading: isUsersLoading } = useQuery({
    enabled: canFilterUsers,
    queryKey: ["users", "filter", debouncedUserSearch],
    queryFn: () =>
      fetchUsers({ page: 1, limit: 20, searchTerm: debouncedUserSearch }),
  });

  useEffect(() => {
    if (usersData?.data) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUserMap((prev) => {
        const newMap = { ...prev };
        usersData.data.forEach((user: any) => {
          newMap[user._id] = user.name;
        });
        return newMap;
      });
    }
  }, [usersData]);

  useEffect(() => {
    if (!userId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUserSearchTerm("");
    }
  }, [userId]);

  const hasActiveFilters =
    !!date?.from || !!searchTerm || !!userId || !!action || !!status;

  return (
    <Card className="border-border bg-card w-full overflow-hidden shadow-sm transition-all duration-200">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger
          asChild
          className="group bg-muted/30 hover:bg-muted/50 flex w-full cursor-pointer items-center justify-between px-5 py-4 transition-colors select-none"
        >
          <div>
            <div className="flex items-center gap-2.5">
              <div className="bg-primary/10 text-primary flex h-7 w-7 items-center justify-center rounded-md">
                <Filter className="h-4 w-4" />
              </div>
              <span className="text-sm font-semibold tracking-tight">
                Filter & Search
              </span>

              {hasActiveFilters && !open && (
                <span className="bg-primary/10 text-primary ml-2 rounded-full px-2 py-0.5 text-[10px] font-medium">
                  Active
                </span>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 shrink-0 rounded-full"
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
            <div className="grid grid-cols-1 items-end gap-5 md:grid-cols-12">
              <Field className="max-w-full md:col-span-3 lg:col-span-3">
                <FieldLabel htmlFor="inline-start-input">
                  Search Query
                </FieldLabel>
                <InputGroup className="has-[[data-slot=input-group-control]:focus-visible]:border-primary has-[[data-slot=input-group-control]:focus-visible]:border-2 has-[[data-slot=input-group-control]:focus-visible]:ring-0">
                  <InputGroupInput
                    id="inline-start-input"
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <InputGroupAddon align="inline-start">
                    <SearchIcon className="text-muted-foreground" />
                  </InputGroupAddon>
                  {searchTerm && (
                    <InputGroupAddon
                      align="inline-end"
                      className="cursor-pointer"
                      onClick={() => setSearchTerm("")}
                    >
                      <X className="h-3 w-3" />
                    </InputGroupAddon>
                  )}
                </InputGroup>
              </Field>

              <Field className="md:col-span-2 lg:col-span-3">
                <FieldLabel htmlFor="date">Date Range</FieldLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      id="date"
                      variant="outline"
                      className={cn(
                        "h-10 w-full justify-start text-left font-normal transition-colors",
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
                  <PopoverContent className="w-auto p-0" align="start">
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
              {canFilterUsers && (
                <Field className="max-w-full md:col-span-2 lg:col-span-2">
                  <FieldLabel htmlFor="employee-select">Select User</FieldLabel>
                  <div className="relative">
                    <Combobox
                      items={
                        usersData?.data.map((user) => ({
                          label: user.name,
                          value: (user as any)._id,
                        })) || []
                      }
                      value={userId || ""}
                      onValueChange={setUserId}
                    >
                      <ComboboxInput
                        id="employee-select"
                        placeholder="Type to search..."
                        value={
                          userId && userMap[userId]
                            ? userMap[userId]
                            : userSearchTerm
                        }
                        onChange={(e: any) => {
                          setUserSearchTerm(e.target.value);
                          if (userId) setUserId(null);
                        }}
                      />
                      <ComboboxContent>
                        <ComboboxEmpty>
                          {isUsersLoading ? "Searching..." : "No users found."}
                        </ComboboxEmpty>
                        <ComboboxList>
                          {(item: { label: string; value: string }) => (
                            <ComboboxItem
                              key={item.value}
                              value={item.value}
                              onSelect={() => {
                                setUserId(item.value);
                                setUserSearchTerm("");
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
              )}

              <Field className="max-w-full md:col-span-2 lg:col-span-2">
                <FieldLabel htmlFor="action-select">Select Action</FieldLabel>
                <Select
                  value={action || ""}
                  onValueChange={(val) => setAction(val === "all" ? null : val)}
                >
                  <SelectTrigger id="action-select">
                    <SelectValue placeholder="Select action" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">All Actions</SelectItem>
                      <SelectItem value="UPDATE">Update</SelectItem>
                      <SelectItem value="CREATE">Create</SelectItem>
                      <SelectItem value="READ">Read</SelectItem>
                      <SelectItem value="DELETE">Delete</SelectItem>
                      <SelectItem value="SOFT_DELETE">Soft Delete</SelectItem>
                      <SelectItem value="RESTORE">Restore</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field className="max-w-full md:col-span-2 lg:col-span-2">
                <FieldLabel htmlFor="status-select">Select Status</FieldLabel>
                <Select
                  value={status || ""}
                  onValueChange={(val) => setStatus(val === "all" ? null : val)}
                >
                  <SelectTrigger id="status-select">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                      <SelectItem value="failure">Failure</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              {hasActiveFilters && (
                <div className="flex h-10 items-center justify-end gap-2 md:col-span-12 lg:col-span-12">
                  <Button
                    variant="outline"
                    onClick={onClearFilters}
                    className="text-muted-foreground hover:text-foreground h-9 w-full px-3 text-xs md:w-auto"
                  >
                    <FunnelX className="size-4" /> Clear All Filters
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
};

export default ActivityLogsFilter;
