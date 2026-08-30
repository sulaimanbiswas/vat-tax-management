"use client";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "./components/app-sidebar";
import AppHeader from "./components/app-header";
import { useAuth } from "@/context/auth-context";
import { Loader } from "lucide-react";
import { useSiteSettings } from "@/context/site-settings-context";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { appLoading } = useAuth();
  const { settings } = useSiteSettings();

  if (appLoading) {
    return (
      <div className="flex flex-col h-screen w-screen items-center justify-center gap-2">
        <Loader className="size-6 animate-spin text-primary" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs text-muted-foreground">
          <span>
            {settings.footer.copyrightText ||
              `© ${new Date().getFullYear()} ${settings.general.siteName}`}
          </span>
          <div className="flex flex-wrap gap-3">
            {settings.footer.privacyPolicyUrl && (
              <a
                href={settings.footer.privacyPolicyUrl}
                target="_blank"
                rel="noreferrer"
              >
                Privacy
              </a>
            )}
            {settings.footer.termsUrl && (
              <a
                href={settings.footer.termsUrl}
                target="_blank"
                rel="noreferrer"
              >
                Terms
              </a>
            )}
            {settings.social.facebookUrl && (
              <a
                href={settings.social.facebookUrl}
                target="_blank"
                rel="noreferrer"
              >
                Facebook
              </a>
            )}
            {settings.social.linkedinUrl && (
              <a
                href={settings.social.linkedinUrl}
                target="_blank"
                rel="noreferrer"
              >
                LinkedIn
              </a>
            )}
            {settings.social.youtubeUrl && (
              <a
                href={settings.social.youtubeUrl}
                target="_blank"
                rel="noreferrer"
              >
                YouTube
              </a>
            )}
          </div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  );
};

export default Layout;
