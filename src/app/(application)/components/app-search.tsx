"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  FilePlus2,
  Home,
  Layers,
  Search,
  Settings,
  Shield,
  Tag,
  User,
  type LucideIcon,
} from "lucide-react";

type AdminPage = {
  title: string;
  description: string;
  url: string;
  group: "Platform" | "Quick Actions" | "Settings";
  icon: LucideIcon;
  keywords: string[];
};

const adminPages: AdminPage[] = [
  {
    title: "Dashboard",
    description: "Admin overview and performance",
    url: "/dashboard",
    group: "Platform",
    icon: Home,
    keywords: ["home", "analytics", "summary", "stats"],
  },
  {
    title: "Services",
    description: "Manage system services",
    url: "/services",
    group: "Platform",
    icon: Settings,
    keywords: ["services", "config", "list", "management"],
  },
  {
    title: "Create Service",
    description: "Add a new service",
    url: "/services/create",
    group: "Quick Actions",
    icon: FilePlus2,
    keywords: ["new service", "add service", "create"],
  },
  {
    title: "Users",
    description: "Manage user accounts",
    url: "/users",
    group: "Platform",
    icon: User,
    keywords: ["users", "accounts", "people", "list"],
  },
  {
    title: "Roles",
    description: "Manage user roles and permissions",
    url: "/roles",
    group: "Platform",
    icon: Shield,
    keywords: ["roles", "permissions", "access", "security"],
  },
  {
    title: "Types",
    description: "System type configurations",
    url: "/type",
    group: "Settings",
    icon: Layers,
    keywords: ["type", "settings", "configuration"],
  },
  {
    title: "Categories",
    description: "Manage system categories",
    url: "/category",
    group: "Settings",
    icon: Tag,
    keywords: ["category", "categories", "settings", "labels"],
  },
];

const isActivePath = (pathname: string, url: string) => {
  if (url === "/dashboard") {
    return pathname === url;
  }
  return pathname === url || pathname.startsWith(`${url}/`);
};

const AppSearch = () => {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (isEditable) {
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((current) => !current);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const groupedPages = useMemo(() => {
    const groups = new Map<string, typeof adminPages>();

    adminPages.forEach((page) => {
      const existing = groups.get(page.group) ?? [];
      groups.set(page.group, [...existing, page]);
    });

    return Array.from(groups.entries());
  }, []);

  const navigateTo = (url: string) => {
    setOpen(false);

    if (!pathname || isActivePath(pathname, url)) {
      return;
    }

    router.push(url);
  };

  return (
    <>
      <Button
        variant="outline"
        className="group border-border/50 bg-muted/40 text-muted-foreground hover:bg-muted/80 hover:text-foreground relative h-10 w-full justify-start rounded-xl px-4 text-sm font-normal shadow-none transition-all duration-200 sm:pr-16 md:w-80"
        onClick={() => setOpen(true)}
      >
        <Search className="h-4 w-4 shrink-0 opacity-60 transition-colors group-hover:opacity-100" />
        <span className="truncate">Search everywhere...</span>
        <kbd className="border-border/50 bg-background/50 pointer-events-none absolute top-2 right-2 hidden h-6 items-center gap-1 rounded-md border px-1.5 font-mono text-[10px] font-medium opacity-100 shadow-sm select-none sm:flex">
          Ctrl K
        </kbd>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command className="bg-background/95 w-full overflow-hidden rounded-xl backdrop-blur-xl">
          <div className="border-border/50 flex items-center border-b px-3">
            <CommandInput
              placeholder="Search pages, settings, or actions..."
              className="h-14 w-full border-0 border-none shadow-none focus-visible:ring-0"
            />
          </div>

          <CommandList className="max-h-[60vh] p-2">
            <CommandEmpty className="text-muted-foreground py-12 text-center text-sm">
              No matching results found.
            </CommandEmpty>

            {groupedPages.map(([groupName, pages]) => (
              <CommandGroup
                key={groupName}
                heading={groupName}
                className="**:[[cmdk-group-heading]]:text-muted-foreground/70 The class `[&_[cmdk-group-heading]]:font-semibold` can be written as `**:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-2 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:tracking-wider"
              >
                {pages.map((page) => {
                  const active = pathname
                    ? isActivePath(pathname, page.url)
                    : false;

                  return (
                    <CommandItem
                      key={page.url}
                      value={`${page.title} ${page.description} ${page.keywords.join(" ")}`}
                      onSelect={() => navigateTo(page.url)}
                      className="group data-[selected=true]:bg-primary/5 data-[selected=true]:text-primary flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 transition-all"
                    >
                      <div className="border-border/50 bg-background group-data-[selected=true]:border-primary/20 group-data-[selected=true]:bg-primary/10 group-data-[selected=true]:text-primary text-muted-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-md border shadow-sm transition-colors">
                        <page.icon className="h-4 w-4" />
                      </div>

                      <div className="flex flex-1 flex-col gap-0.5">
                        <span className="text-sm leading-none font-medium">
                          {page.title}
                        </span>
                        <span className="text-muted-foreground line-clamp-1 text-xs">
                          {page.description}
                        </span>
                      </div>

                      {active && (
                        <div className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                          Current
                        </div>
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
};

export default AppSearch;
