import { SidebarInset, SidebarProvider, } from "@/components/ui/sidebar"
import AppSidebar from "./components/app-sidebar"
import AppHeader from "./components/app-header"

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <SidebarProvider>
            <AppSidebar />
            <SidebarInset>
                <AppHeader />
                <div className="bg-accent flex min-h-[calc(100vh-3rem)] flex-col gap-4 p-4 pt-0">
                    {children}
                </div>
            </SidebarInset>
        </SidebarProvider>

    )
}

export default Layout