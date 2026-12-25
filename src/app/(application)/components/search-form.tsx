"use client";

import { Search } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";
import { Kbd } from "@/components/ui/kbd";
import { useEffect, useState } from "react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command";
import { useAuth } from "@/context/auth-context";
import { usePermission } from "@/hooks/use-permission";
import { usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { getVisibleNavigationGroups } from "./navigation";

export function SearchForm({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const { hasPermission } = usePermission();
  const { user } = useAuth();
  const visibleGroups = getVisibleNavigationGroups(
    hasPermission,
    user?.type === "admin",
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        typeof event.key === "string" &&
        event.key.toLowerCase() === "k" &&
        (event.metaKey || event.ctrlKey)
      ) {
        event.preventDefault();
        setQuery("");
        setOpen((currentOpen) => !currentOpen);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      setQuery("");
    }
  };

  const navigateTo = (url: string) => {
    handleOpenChange(false);

    if (pathname !== url) {
      router.push(url);
    }
  };

  return (
    <>
      <div
        className={cn("flex w-full items-center gap-2", className)}
        onClick={() => setOpen(true)}
      >
        <InputGroup className="border-border/80 bg-background/55 h-9 w-full cursor-pointer rounded-none has-[[data-slot=input-group-control]:focus-visible]:ring-1">
          <InputGroupInput
            aria-label="Search pages"
            className="cursor-pointer"
            placeholder="Search pages..."
            readOnly
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setOpen(true);
              }
            }}
          />
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end" className="hidden sm:flex">
            <Kbd>Ctrl K</Kbd>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <CommandDialog
        open={open}
        onOpenChange={handleOpenChange}
        title="Search pages"
        description="Search the pages available in your workspace."
      >
        <Command loop>
          <CommandInput
            autoFocus
            placeholder="Search pages..."
            value={query}
            onValueChange={setQuery}
          />
          <CommandList>
            <CommandEmpty>
              {query.trim()
                ? `No pages found for “${query.trim()}”.`
                : "No pages are available."}
            </CommandEmpty>

            {visibleGroups.map((group) => (
              <CommandGroup key={group.label} heading={group.label}>
                {group.items.flatMap((item) => {
                  const searchItems = item.items?.length ? item.items : [item];

                  return searchItems.map((searchItem) => {
                    const Icon = searchItem.icon ?? item.icon;
                    const isCurrent =
                      pathname === searchItem.url ||
                      pathname.startsWith(`${searchItem.url}/`);

                    return (
                      <CommandItem
                        key={searchItem.url}
                        value={`${group.label} ${item.title} ${searchItem.title}`}
                        keywords={[
                          ...(item.keywords ?? []),
                          ...(searchItem.keywords ?? []),
                          searchItem.url.replaceAll("/", " "),
                        ]}
                        aria-current={isCurrent ? "page" : undefined}
                        onSelect={() => navigateTo(searchItem.url)}
                      >
                        {Icon && <Icon />}
                        <span>{searchItem.title}</span>
                        <CommandShortcut>
                          {isCurrent ? "Current" : "Enter"}
                        </CommandShortcut>
                      </CommandItem>
                    );
                  });
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
