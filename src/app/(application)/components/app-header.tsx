import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Lightbulb } from "lucide-react";

const AppHeader = () => {
    return (
        <header className="flex h-16 shrink-0 items-center gap-2">
            <div className="flex items-center justify-end gap-2 px-4">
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
                        <Lightbulb className="rtl:rotate-180" />
                        <span className="sr-only">Toggle Sidebar</span>
                    </Button>
                </div>
            </div>
        </header>
    );
};

export default AppHeader;
