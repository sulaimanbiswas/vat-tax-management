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
        "sticky top-0 z-40 flex h-16 shrink-0 items-center gap-2 border-b border-border/80 bg-background/88 px-2 backdrop-blur-xl transition-transform duration-300 scroll-fade scroll-fade-24",
        isHeaderVisible ? "translate-y-0" : "-translate-y-full",
      )}
    >
      <div className="flex w-full items-center justify-between gap-2 px-2">
        <div className="flex items-center gap-3">
          <SidebarTrigger className="-ml-1" />
          <div className="hidden h-5 w-px bg-border sm:block" />
          <div className="hidden items-center gap-2 sm:flex">
            <Circle className="size-2 fill-primary text-primary" />
            <span className="text-[10px] font-semibold tracking-[0.1em] text-muted-foreground uppercase">
              Workspace operational
            </span>
          </div>
        </div>
        <div className=" flex items-center justify-end gap-2">
          <SearchForm className="w-40 md:w-68 md:inline-flex" />
          <Button
            data-sidebar="trigger"
            data-slot="sidebar-trigger"
            variant="outline"
            size="icon-sm"
            className="relative rounded-none"
          >
            <Bell className="rtl:rotate-180" />
            <span className="absolute top-1 right-1 size-1.5 bg-primary" />
            <span className="sr-only">Notifications</span>
          </Button>
          <ThemeToggle variant="outline" className="rounded-none" />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
