"use client";

import {
  Activity,
  BadgePercent,
  ChevronRight,
  FileDigit,
  FileCheck2,
  History,
  Home,
  LucideIcon,
  Building2,
  Palette,
  Files,
  ShieldCog,
  Truck,
  User,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { NavUser } from "./nav-user";
import { PERMISSIONS } from "@/constants/permission";
import { usePathname } from "next/navigation";
import { usePermission } from "@/hooks/use-permission";
import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSiteSettings } from "@/context/site-settings-context";

interface itemsType {
  title: string;
  url: string;
  icon?: LucideIcon;
  className?: string;
  permissions?: string[];
  items?: {
    title: string;
    url: string;
    icon?: LucideIcon;
    permissions?: string[];
  }[];
}

interface itemsGroupsType {
  label: string;
  items: itemsType[];
}

const itemsGroups: itemsGroupsType[] = [
  {
    label: "Dashboard",
    items: [
      {
        title: "Home",
        url: "/dashboard",
        icon: Home,
      },
    ],
  },

  {
    label: "Contacts",
    items: [
      {
        title: "Supplier",
        url: "/suppliers",
        icon: Truck,
        permissions: [
          PERMISSIONS.READ_ALL_SUPPLIER,
          PERMISSIONS.READ_OWN_SUPPLIER,
        ],
      },
      {
        title: "VAT Code",
        url: "/vat-codes",
        icon: BadgePercent,
        permissions: [PERMISSIONS.READ_VAT_CODE],
      },
      {
        title: "VDS TDS",
        url: "/vds-tds",
        icon: BadgePercent,
        permissions: [
          PERMISSIONS.READ_ALL_VDS_TDS,
          PERMISSIONS.READ_OWN_VDS_TDS,
        ],
      },
      {
        title: "Generated Documents",
        url: "/tax-documents",
        icon: FileCheck2,
        permissions: [
          PERMISSIONS.READ_ALL_TAX_DOCUMENT,
          PERMISSIONS.READ_OWN_TAX_DOCUMENT,
          PERMISSIONS.READ_ALL_VDS_TDS,
          PERMISSIONS.READ_OWN_VDS_TDS,
        ],
      },
    ],
  },

  {
    label: "Users",
    items: [
      {
        title: "Users",
        url: "/users",
        icon: User,
        permissions: [PERMISSIONS.READ_USER],
      },
      {
        title: "Roles",
        url: "/roles",
        icon: ShieldCog,
        permissions: [PERMISSIONS.READ_ROLE],
      },
    ],
  },
  {
    label: "Settings",
    items: [
      {
        title: "Company Settings",
        url: "/company-settings",
        icon: Building2,
        permissions: [
          PERMISSIONS.READ_COMPANY_SETTINGS,
          PERMISSIONS.UPDATE_COMPANY_SETTINGS,
          PERMISSIONS.READ_ALL_VDS_TDS,
        ],
      },
      {
        title: "Document Settings",
        url: "/document-settings",
        icon: Files,
        permissions: [
          PERMISSIONS.READ_DOCUMENT_SETTINGS,
          PERMISSIONS.UPDATE_DOCUMENT_SETTINGS,
          PERMISSIONS.READ_COMPANY_SETTINGS,
          PERMISSIONS.READ_ALL_VDS_TDS,
        ],
      },
      {
        title: "Site Settings",
        url: "/site-settings",
        icon: Palette,
        permissions: [
          PERMISSIONS.READ_SITE_SETTINGS,
          PERMISSIONS.UPDATE_SITE_SETTINGS,
          PERMISSIONS.READ_COMPANY_SETTINGS,
          PERMISSIONS.READ_ALL_VDS_TDS,
        ],
      },
    ],
  },

  {
    label: "System Logs",
    items: [
      {
        title: "Activity Logs",
        url: "/activity-logs",
        icon: Activity,
        permissions: [
          PERMISSIONS.READ_ALL_ACTIVITY_LOG,
          PERMISSIONS.READ_OWN_ACTIVITY_LOG,
        ],
      },
      {
        title: "Login History",
        url: "/login-history",
        icon: History,
        permissions: [
          PERMISSIONS.READ_ALL_LOGIN_HISTORY,
          PERMISSIONS.READ_OWN_LOGIN_HISTORY,
        ],
      },
    ],
  },
];

const checkIsActive = (url: string, pathname: string) => {
  if (!url) return false;
  return pathname === url || pathname.startsWith(`${url}/`);
};

const getActiveTitle = (pathname: string) => {
  for (const group of itemsGroups) {
    for (const item of group.items) {
      if (
        item.items &&
        item.items.some((subItem) => checkIsActive(subItem.url, pathname))
      ) {
        return item.title;
      }
    }
  }
  return null;
};

export function AppSidebar({
  className,
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const { hasPermission } = usePermission();
  const { settings } = useSiteSettings();

  const [openItem, setOpenItem] = useState<string | null>(() =>
    getActiveTitle(pathname),
  );

  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    const activeTitle = getActiveTitle(pathname);
    if (activeTitle) {
      setOpenItem(activeTitle);
    }
  }

  const filteredGroups = itemsGroups
    .map((group) => {
      const filteredItems = group.items
        .map((item) => {
          if (item.items) {
            const validSubItems = item.items.filter(
              (sub) => !sub.permissions || hasPermission(sub.permissions),
            );
            return { ...item, items: validSubItems };
          }
          return item;
        })
        .filter((item) => {
          if (item.permissions && !hasPermission(item.permissions))
            return false;
          if (item.items && item.items.length === 0) return false;
          return true;
        });

      return { ...group, items: filteredItems };
    })
    .filter((group) => group.items.length > 0);

  return (
    <Sidebar
      collapsible="icon"
      variant="sidebar"
      className={cn("app-shell-sidebar", className)}
      {...props}
    >
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              asChild
              tooltip={settings.general.siteName}
              className="h-14 rounded-none border border-sidebar-border bg-sidebar-accent/25 p-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:border-transparent! group-data-[collapsible=icon]:bg-transparent! group-data-[collapsible=icon]:p-1! group-data-[collapsible=icon]:hover:bg-sidebar-accent!"
            >
              <Link href="/dashboard" className="flex items-center gap-2">
                <div className="flex aspect-square size-8 shrink-0 items-center justify-center overflow-hidden bg-sidebar-primary text-sidebar-primary-foreground">
                  {settings.branding.logoLight && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={settings.branding.logoLight}
                      alt=""
                      className={cn(
                        "size-full object-contain",
                        settings.branding.logoDark && "dark:hidden",
                      )}
                    />
                  )}
                  {settings.branding.logoDark && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={settings.branding.logoDark}
                      alt=""
                      className={cn(
                        "size-full object-contain",
                        settings.branding.logoLight && "hidden dark:block",
                      )}
                    />
                  )}
                  {!settings.branding.logoLight &&
                    !settings.branding.logoDark && (
                      <FileDigit className="size-4" />
                    )}
                </div>
                <div className="grid min-w-0 flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate text-[13px] font-semibold">
                    {settings.general.siteName}
                  </span>
                  <span className="truncate text-[9px] tracking-[0.04em] text-sidebar-foreground/45 uppercase">
                    {settings.general.tagline || "Admin Panel"}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="scroll-fade scroll-fade-24 px-1">
        {filteredGroups.map((group: itemsGroupsType, groupIndex: number) => (
          <SidebarGroup key={groupIndex}>
            <SidebarGroupLabel className="text-[9px] font-semibold tracking-[0.14em] text-sidebar-foreground/35 uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarMenu>
              {group?.items?.map((item: itemsType) => {
                const isUrlActive = checkIsActive(item.url, pathname);
                const isChildActive = item.items?.some((sub) =>
                  checkIsActive(sub.url, pathname),
                );

                return item.items ? (
                  <Collapsible
                    key={item.title}
                    asChild
                    open={openItem === item.title}
                    onOpenChange={(isOpen) =>
                      setOpenItem(isOpen ? item.title : null)
                    }
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={item.title}
                          isActive={isChildActive}
                          className={cn(
                            "rounded-none border-l-2 border-transparent text-sidebar-foreground/68 transition-all duration-200 hover:bg-sidebar-accent hover:text-sidebar-foreground",
                            isChildActive
                              ? "border-sidebar-primary bg-sidebar-accent font-medium text-sidebar-primary"
                              : "group-data-[state=open]/collapsible:border-sidebar-border",
                            "group-data-[collapsible=icon]:border-l-0",
                          )}
                        >
                          {item.icon && <item.icon />}
                          <span>{item.title}</span>
                          <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub className="mx-0 px-0 mt-1">
                          {item.items?.map((subItem) => {
                            const isSubItemActive = checkIsActive(
                              subItem.url,
                              pathname,
                            );

                            return (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton
                                  asChild
                                  isActive={isSubItemActive}
                                  className={cn(
                                    "relative rounded-none border-l-2 text-sidebar-foreground/60 transition-colors hover:text-sidebar-foreground",
                                    isSubItemActive
                                      ? "border-sidebar-primary bg-sidebar-accent/70 font-medium text-sidebar-primary"
                                      : "border-transparent hover:border-sidebar-border",
                                  )}
                                >
                                  <Link
                                    href={subItem.url}
                                    className="w-full pl-3"
                                  >
                                    {subItem.icon && (
                                      <subItem.icon className="size-4" />
                                    )}
                                    <span>{subItem.title}</span>
                                  </Link>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            );
                          })}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={isUrlActive}
                      className={cn(
                        "rounded-none border-l-2 text-sidebar-foreground/68 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
                        isUrlActive
                          ? "border-sidebar-primary bg-sidebar-accent font-medium text-sidebar-primary"
                          : "border-transparent",
                        "group-data-[collapsible=icon]:border-l-0",
                      )}
                    >
                      <Link href={item.url}>
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  );
}
