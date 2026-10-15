import {
  Activity,
  BadgePercent,
  Building2,
  FileCheck2,
  Files,
  History,
  Home,
  LucideIcon,
  Palette,
  ShieldCog,
  Truck,
  User,
} from "lucide-react";
import { PERMISSIONS } from "@/constants/permission";

export interface NavigationItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  className?: string;
  permissions?: string[];
  keywords?: string[];
  items?: NavigationItem[];
}

export interface NavigationGroup {
  label: string;
  items: NavigationItem[];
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
          PERMISSIONS.READ_ALL_VDS_TDS,
          PERMISSIONS.READ_OWN_VDS_TDS,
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
        title: "Company Settings",
        url: "/company-settings",
        icon: Building2,
        keywords: ["company", "organization", "business settings"],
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
        keywords: ["documents", "template", "certificate settings"],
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
        keywords: ["site", "branding", "theme", "appearance"],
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
) {
  return navigationGroups
    .map((group) => {
      const items = group.items
        .map((item) => {
          if (!item.items) return item;

          const items = item.items.filter(
            (subItem) =>
              !subItem.permissions || hasPermission(subItem.permissions),
          );

          return { ...item, items };
        })
        .filter((item) => {
          if (item.permissions && !hasPermission(item.permissions)) {
            return false;
          }

          return !item.items || item.items.length > 0;
        });

      return { ...group, items };
    })
    .filter((group) => group.items.length > 0);
}
