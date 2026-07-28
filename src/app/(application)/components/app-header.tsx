"use client";

import { ThemeToggle } from "@/components/partial/theme-trigger";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Bell } from "lucide-react";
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
        "flex h-16 shrink-0 items-center gap-2  bg-background px-2 sticky top-0 z-40 transition-transform duration-300 scroll-fade scroll-fade-24 border-b border-border",
        isHeaderVisible ? "translate-y-0" : "-translate-y-full",
      )}
    >
      <div className="flex w-full items-center justify-between gap-2 px-2">
        <div className="">
          <SidebarTrigger className="-ml-1 md:hidden" />
        </div>
        <div className=" flex items-center justify-end gap-2">
          <SearchForm className="w-40 md:w-68 md:inline-flex" />
          <Button
            data-sidebar="trigger"
            data-slot="sidebar-trigger"
            variant="ghost"
            size="icon-sm"
          >
            <Bell className="rtl:rotate-180" />
            <span className="sr-only">Notifications</span>
          </Button>
          <ThemeToggle variant={"ghost"} />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;
