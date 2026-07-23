import { ThemeToggle } from "@/components/partial/theme-trigger";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Bell } from "lucide-react";

const AppHeader = () => {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2">
      <div className="flex w-full items-center justify-between gap-2 px-4">
        <div className="">
          <SidebarTrigger className="-ml-1 md:hidden" />
        </div>
        <div className=" flex items-center justify-end gap-2">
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
