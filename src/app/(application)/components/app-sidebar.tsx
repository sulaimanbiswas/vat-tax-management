"use client";

import {
  Activity,
  ChevronRight,
  Home,
  LucideIcon,
  Minus,
  Settings2,
  Terminal,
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
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";
import { ComponentProps, useState } from "react";
import { usePathname } from "next/navigation";
import { NavUser } from "./nav-user";
import { cn } from "@/lib/utils";
import { PERMISSIONS } from "@/constants/permission";
import { useAuth } from "@/context/auth-context";
import { usePermission } from "@/hooks/use-permission";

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

      {
        title: "Users",
        url: "/users",
        icon: User,
        permissions: [
          PERMISSIONS.READ_USER,
          PERMISSIONS.CREATE_USER,
          PERMISSIONS.UPDATE_USER,
          PERMISSIONS.DELETE_USER,
          PERMISSIONS.SOFT_DELETE_USER,
          PERMISSIONS.CREATE_ROLE,
          PERMISSIONS.UPDATE_ROLE,
          PERMISSIONS.DELETE_ROLE,
          PERMISSIONS.SOFT_DELETE_ROLE,
        ],
        items: [
          {
            title: "Users",
            url: "/users",
            icon: Minus,
            permissions: [
              PERMISSIONS.READ_USER,
              PERMISSIONS.CREATE_USER,
              PERMISSIONS.UPDATE_USER,
              PERMISSIONS.DELETE_USER,
              PERMISSIONS.SOFT_DELETE_USER,
            ],
          },
          {
            title: "Roles",
            url: "/roles",
            icon: Minus,
            permissions: [
              PERMISSIONS.READ_ROLE,
              PERMISSIONS.CREATE_ROLE,
              PERMISSIONS.UPDATE_ROLE,
              PERMISSIONS.DELETE_ROLE,
              PERMISSIONS.SOFT_DELETE_ROLE,
            ],
          },
        ],
      },
    ],
  },
  {
    label: "Settings",
    items: [
      {
        title: "Settings",
        url: "",
        icon: Settings2,
        items: [
          {
            title: "Profile",
            url: "/profile",
            icon: Minus,
          },
        ],
      },
      {
        title: "System Logs",
        url: "/logs",
        icon: Activity,
        permissions: [
          PERMISSIONS.READ_ALL_ACTIVITY_LOG,
          PERMISSIONS.READ_OWN_ACTIVITY_LOG,
          PERMISSIONS.READ_ALL_LOGIN_HISTORY,
          PERMISSIONS.READ_OWN_LOGIN_HISTORY
        ],
        items: [
          {
            title: "Activity Logs",
            url: "/activity-logs",
            icon: Minus,
            permissions: [PERMISSIONS.READ_ALL_ACTIVITY_LOG, PERMISSIONS.READ_OWN_ACTIVITY_LOG],
          },
          {
            title: "Login History",
            url: "/login-history",
            icon: Minus,
            permissions: [PERMISSIONS.READ_ALL_LOGIN_HISTORY, PERMISSIONS.READ_OWN_LOGIN_HISTORY],
          },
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

const AppSidebar = ({ ...props }: ComponentProps<typeof Sidebar>) => {
  const pathname = usePathname();
  const { user } = useAuth();

  const { hasPermission } = usePermission();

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
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader className="h-12">
        <SidebarMenu>
          <SidebarMenuItem>
            <div className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground flex items-center gap-3 rounded-lg">
              <div className="text-sidebar-primary flex aspect-square size-8 items-center justify-center rounded-lg">
                <Terminal className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">
                  {user?.name || "Admin"}
                </span>
                {/* <span className="truncate text-xs">
                  {user?.name || "Admin"}
                </span> */}
              </div>
            </div>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <Separator
        orientation="horizontal"
        className="mr-2 data-[orientation=vertical]:h-4"
      />
      <SidebarContent>
        {filteredGroups.map((group: itemsGroupsType, groupIndex: number) => (
          <SidebarGroup key={groupIndex}>
            <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
            <SidebarMenu>
              {group?.items?.map((item: itemsType) => {
                const isUrlActive = checkIsActive(item.url, pathname);
                const isChildActive = item.items?.some((sub) =>
                  checkIsActive(sub.url, pathname),
                );

                return item.items ? (
                  <Collapsible
                    key={item.title}

                    open={openItem === item.title}
                    onOpenChange={(isOpen) => {
                      setOpenItem(isOpen ? item.title : null);
                    }}
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger >
                        <SidebarMenuButton
                          tooltip={item.title}
                          isActive={isChildActive}
                          className={cn(
                            "group-data-[state=open]/collapsible:border-primary border-l-4 border-transparent group-data-[state=open]/collapsible:border-l-4",
                            isChildActive
                              ? "border-primary"
                              : "border-transparent",
                          )}
                        >
                          {item.icon && <item.icon />}
                          <span>{item.title}</span>
                          <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub className="mx-0 px-0">
                          {item.items?.map((subItem) => {
                            const isSubItemActive = checkIsActive(
                              subItem.url,
                              pathname,
                            );

                            return (
                              <SidebarMenuSubItem key={subItem.title}>
                                <SidebarMenuSubButton
                                  isActive={isSubItemActive}
                                  className={cn(
                                    "border-l-4 transition-colors",
                                    isSubItemActive
                                      ? "border-primary"
                                      : "border-transparent",
                                  )}
                                >
                                  <Link
                                    href={subItem.url}
                                    className="w-full pl-5"
                                  >
                                    {subItem.icon && <subItem.icon />}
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
                      tooltip={item.title}
                      isActive={isUrlActive}
                      className={cn(
                        "border-l-4 transition-colors",
                        isUrlActive ? "border-primary" : "border-transparent",
                      )}
                    >
                      <Link href={item.url}>
                        {item.icon && <item.icon width={16} height={16} />}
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
      <SidebarRail />
    </Sidebar>
  );
};

export default AppSidebar;
