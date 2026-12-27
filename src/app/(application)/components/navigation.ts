import {
  Activity,
  BadgePercent,
  Building2,
  FileCheck2,
  Files,
  History,
  Home,
  LucideIcon,
  Mail,
  MessageSquare,
  Palette,
  ShieldCog,
  Settings,
  RotateCcw,
  Truck,
  User,
} from "lucide-react";
import { PERMISSIONS } from "@/constants/permission";
import { settingsPermissions } from "@/constants/settings-permissions";

export interface NavigationItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  className?: string;
  permissions?: string[];
  allPermissions?: string[];
  keywords?: string[];
  items?: NavigationItem[];
  hideSubmenu?: boolean;
  adminOnly?: boolean;
}

export interface NavigationGroup {
  label: string;
  items: NavigationItem[];
}

const settingsSections: NavigationItem[] = [
  {
    title: "Company",
    url: "/settings/company",
    icon: Building2,
    keywords: ["company", "organization", "business settings", "bin", "tin"],
    permissions: settingsPermissions.company.view,
  },
  {
    title: "Documents",
    url: "/settings/documents",
    icon: Files,
    keywords: ["documents", "template", "certificate settings", "print layout"],
    permissions: settingsPermissions.document.view,
  },
  {
    title: "Site",
    url: "/settings/site",
    icon: Palette,
    keywords: ["site", "branding", "theme", "appearance"],
    permissions: settingsPermissions.site.view,
  },
  {
    title: "SMTP",
    url: "/settings/smtp",
    icon: Mail,
    keywords: ["email", "mail server", "delivery", "smtp"],
    adminOnly: true,
  },
  {
    title: "Message Settings",
    url: "/settings/messages",
    icon: MessageSquare,
    keywords: ["mushak 6.6", "email template", "supplier email", "tokens"],
    adminOnly: true,
  },
  {
    title: "Supplier PSR",
    url: "/settings/psr",
    icon: RotateCcw,
    keywords: ["supplier", "psr", "tax return", "reset", "undo"],
    allPermissions: settingsPermissions.supplierPsr,
  },
];

function canViewNavigationItem(
  item: NavigationItem,
  hasPermission: (permissions: string[]) => boolean,
  isAdmin: boolean,
) {
  return (
    (!item.adminOnly || isAdmin) &&
    (!item.permissions || hasPermission(item.permissions)) &&
    (!item.allPermissions ||
      item.allPermissions.every((permission) => hasPermission([permission])))
  );
}

export function getVisibleSettingsSections(
  hasPermission: (permissions: string[]) => boolean,
  isAdmin = false,
) {
  return settingsSections.filter((section) =>
    canViewNavigationItem(section, hasPermission, isAdmin),
  );
}

export const navigationGroups: NavigationGroup[] = [
  {
    label: "Dashboard",
    items: [
      {
        title: "Home",
        url: "/dashboard",
        icon: Home,
        keywords: ["dashboard", "overview", "summary"],
      },
    ],
  },
  {
    label: "Master Data",
    items: [
      {
        title: "Supplier",
        url: "/suppliers",
        icon: Truck,
        keywords: ["suppliers", "vendor", "contacts"],
        permissions: [
          PERMISSIONS.READ_ALL_SUPPLIER,
          PERMISSIONS.READ_OWN_SUPPLIER,
        ],
      },
      {
        title: "VAT Code",
        url: "/vat-codes",
        icon: BadgePercent,
        keywords: ["vat codes", "tax rate"],
        permissions: [PERMISSIONS.READ_VAT_CODE],
      },
      {
        title: "VDS TDS",
        url: "/vds-tds",
        icon: BadgePercent,
        keywords: ["vds", "tds", "withholding", "deduction"],
        permissions: [
          PERMISSIONS.READ_ALL_VDS_TDS,
          PERMISSIONS.READ_OWN_VDS_TDS,
        ],
      },
      {
        title: "Documents",
        url: "/tax-documents",
        icon: FileCheck2,
        keywords: ["tax documents", "certificates", "generated"],
        permissions: [
          PERMISSIONS.READ_ALL_TAX_DOCUMENT,
          PERMISSIONS.READ_OWN_TAX_DOCUMENT,
        ],
      },
      {
        title: "Challans",
        url: "/challans",
        icon: Files,
        keywords: ["challan", "calan", "treasury", "deposit"],
        permissions: [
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
        keywords: ["people", "accounts", "team"],
        permissions: [PERMISSIONS.READ_USER],
      },
      {
        title: "Roles",
        url: "/roles",
        icon: ShieldCog,
        keywords: ["permissions", "access", "security"],
        permissions: [PERMISSIONS.READ_ROLE],
      },
    ],
  },
  {
    label: "Settings",
    items: [
      {
        title: "Settings",
        url: "/settings",
        icon: Settings,
        items: settingsSections,
        hideSubmenu: true,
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
        keywords: ["activity", "audit", "events", "logs"],
        permissions: [
          PERMISSIONS.READ_ALL_ACTIVITY_LOG,
          PERMISSIONS.READ_OWN_ACTIVITY_LOG,
        ],
      },
      {
        title: "Login History",
        url: "/login-history",
        icon: History,
        keywords: ["login", "sign in", "sessions", "history"],
        permissions: [
          PERMISSIONS.READ_ALL_LOGIN_HISTORY,
          PERMISSIONS.READ_OWN_LOGIN_HISTORY,
        ],
      },
    ],
  },
];

export function getVisibleNavigationGroups(
  hasPermission: (permissions: string[]) => boolean,
  isAdmin = false,
) {
  const canView = (item: NavigationItem) =>
    canViewNavigationItem(item, hasPermission, isAdmin);

  return navigationGroups
    .map((group) => {
      const items = group.items
        .map((item) => {
          if (!item.items) return item;

          const items = item.items.filter(canView);

          return { ...item, items };
        })
        .filter(
          (item) => canView(item) && (!item.items || item.items.length > 0),
        );

      return { ...group, items };
    })
    .filter((group) => group.items.length > 0);
}
