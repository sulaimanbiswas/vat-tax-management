"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { usePermission } from "@/hooks/use-permission";
import { cn } from "@/lib/utils";
import { getVisibleSettingsSections } from "../components/navigation";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { hasPermission } = usePermission();
  const { user } = useAuth();
  const sections = getVisibleSettingsSections(
    hasPermission,
    user?.type === "admin",
  );
  const currentSection = sections.find(({ url }) => url === pathname);
  const mobileNavigation = useRef<HTMLElement>(null);
  const activeUrl = currentSection?.url;

  useEffect(() => {
    const navigation = mobileNavigation.current;
    const activeTab = navigation?.querySelector('[aria-current="page"]');
    if (!navigation?.clientWidth || !activeTab) return;

    const viewport = navigation.getBoundingClientRect();
    const tab = activeTab.getBoundingClientRect();
    if (tab.left < viewport.left) {
      navigation.scrollBy({ left: tab.left - viewport.left - 4 });
    } else if (tab.right > viewport.right) {
      navigation.scrollBy({ left: tab.right - viewport.right + 4 });
    }
  }, [activeUrl]);

  if (sections.length === 0) return children;

  return (
    <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[12rem_minmax(0,1fr)] xl:gap-6">
      <nav
        aria-label="Settings"
        className="bg-card border-border hidden border p-2 xl:sticky xl:top-20 xl:block"
      >
        <h2 className="px-3 py-2 text-sm font-semibold">Settings</h2>
        <ul className="space-y-1">
          {sections.map(({ title, url, icon: Icon }) => {
            const active = currentSection?.url === url;
            return (
              <li key={url}>
                <Link
                  href={url}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-visible:ring-ring flex items-center gap-2.5 rounded-sm px-3 py-2.5 text-sm transition-colors outline-none focus-visible:ring-2",
                    active
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
                  {title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <nav
        ref={mobileNavigation}
        aria-label="Settings"
        className="bg-card border-border min-w-0 overflow-x-auto rounded-md border p-1 xl:hidden"
      >
        <ul className="flex min-w-max gap-1">
          {sections.map(({ title, url }) => {
            const active = currentSection?.url === url;
            return (
              <li key={url} className="flex-1">
                <Link
                  href={url}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "focus-visible:ring-ring flex min-h-11 items-center justify-center rounded-sm px-2.5 text-center text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset sm:px-4 sm:text-sm",
                    active
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
