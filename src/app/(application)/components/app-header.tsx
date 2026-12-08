"use client";

import { ThemeToggle } from "@/components/partial/theme-trigger";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Bell, Circle } from "lucide-react";
import { SearchForm } from "./search-form";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const AppHeader = () => {
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
        setIsHeaderVisible(false);
      } else {
        setIsHeaderVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={cn(
        "border-border/80 bg-background/88 scroll-fade scroll-fade-24 sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b px-2 backdrop-blur-xl transition-transform duration-300",
        isHeaderVisible ? "translate-y-0" : "-translate-y-full",
      )}
    >
      <div className="flex w-full items-center justify-between gap-2 px-2">
        <div className="flex items-center gap-3">
          <SidebarTrigger className="-ml-1" />
          <div className="bg-border hidden h-5 w-px sm:block" />
          <div className="hidden items-center gap-2 sm:flex">
            <Circle className="fill-primary text-primary size-2" />
            <span className="text-muted-foreground text-[10px] font-semibold tracking-[0.1em] uppercase">
              Workspace operational
            </span>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2">
          <SearchForm className="w-40 md:inline-flex md:w-68" />
          <Button
            data-sidebar="trigger"
            data-slot="sidebar-trigger"
            variant="outline"
            size="icon-sm"
            className="relative rounded-none"
          >
            <Bell className="rtl:rotate-180" />
            <span className="bg-primary absolute top-1 right-1 size-1.5" />
            <span className="sr-only">Notifications</span>
          </Button>
          <ThemeToggle variant="outline" className="rounded-none" />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
