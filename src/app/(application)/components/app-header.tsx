"use client";

import { useEffect, useState, useRef } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";

export default function AppHeader() {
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
        "bg-background/95 supports-backdrop-filter:bg-background/60 sticky top-0 z-50 flex h-12 shrink-0 items-center gap-2 backdrop-blur transition-transform duration-300 ease-in-out group-has-data-[collapsible=icon]/sidebar-wrapper:h-12",
        isHeaderVisible
          ? "translate-y-0 border-b shadow-sm"
          : "-translate-y-full",
      )}
    >
      <div className="flex w-full items-center justify-between gap-2 px-4">
        <div className="flex w-full items-center gap-2">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="my-1 h-6" />
          {/* <AppSearch /> */}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="default" size="icon-xs">
            <Plus className="" />
          </Button>
          {/* <Notification /> */}
          <AnimatedThemeToggler className="absolute bottom-5 right-5" />
        </div>
      </div>
    </header>
  );
}
