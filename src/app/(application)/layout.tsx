"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./components/app-sidebar";
import AppHeader from "./components/app-header";
import { useAuth } from "@/context/auth-context";
import { Loader } from "lucide-react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { appLoading } = useAuth();

  if (appLoading) {
    return (
      <div className="flex flex-col h-screen w-screen items-center justify-center gap-2">
        <Loader className="size-6 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Layout;
