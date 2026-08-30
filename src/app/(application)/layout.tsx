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
      <div className="flex h-screen w-screen flex-col items-center justify-center gap-3 bg-[#f3f0e7]">
        <span className="grid size-12 place-items-center bg-[#122019] text-[#58d7a7]">
          <Loader className="size-5 animate-spin" />
        </span>
        <span className="text-[10px] font-semibold tracking-[0.14em] text-[#6f7b75] uppercase">
          Opening secure workspace
        </span>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="bg-[#e9ebe5] dark:bg-background">
        <AppHeader />
        <div className="app-main flex flex-1 flex-col p-3 sm:p-5 lg:p-6">
          {children}
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 bg-background/60 px-5 py-4 text-[9px] tracking-[0.06em] text-muted-foreground uppercase lg:px-6">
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
                className="transition-colors hover:text-primary"
              >
                Privacy
              </a>
            )}
            {settings.footer.termsUrl && (
              <a
                href={settings.footer.termsUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-primary"
              >
                Terms
              </a>
            )}
            {settings.social.facebookUrl && (
              <a
                href={settings.social.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-primary"
              >
                Facebook
              </a>
            )}
            {settings.social.linkedinUrl && (
              <a
                href={settings.social.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-primary"
              >
                LinkedIn
              </a>
            )}
            {settings.social.youtubeUrl && (
              <a
                href={settings.social.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-primary"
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
