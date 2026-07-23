import { SidebarTrigger } from "@/components/ui/sidebar";

const AppHeader = () => {
    return (
        <header className="flex h-16 shrink-0 items-center gap-2">
            <div className="flex items-center gap-2 px-4">
                <SidebarTrigger className="-ml-1 md:hidden" />
            </div>
        </header>
    );
};

export default AppHeader;
