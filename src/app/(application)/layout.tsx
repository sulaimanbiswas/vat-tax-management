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
      <SidebarInset className="dark:bg-background bg-[#e9ebe5]">
        <AppHeader />
        <div className="app-main flex flex-1 flex-col p-3 sm:p-5 lg:p-6">
          {children}
        </div>
        <footer className="border-border/80 bg-background/60 text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t px-5 py-4 text-[9px] tracking-[0.06em] uppercase lg:px-6">
          <span>
            {settings.footer.copyrightText ||
              `© ${new Date().getFullYear()} ${settings.general.siteName}`}
          </span>
          <div className="flex flex-wrap gap-3">
            {settings.general.supportPhone && (
              <a
                href={`tel:${settings.general.supportPhone.replace(/[^+\d]/g, "")}`}
                className="hover:text-primary transition-colors"
              >
                {settings.general.supportPhone}
              </a>
            )}
            {settings.footer.privacyPolicyUrl && (
              <a
                href={settings.footer.privacyPolicyUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition-colors"
              >
                Privacy
              </a>
            )}
            {settings.footer.termsUrl && (
              <a
                href={settings.footer.termsUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition-colors"
              >
                Terms
              </a>
            )}
            {settings.social.facebookUrl && (
              <a
                href={settings.social.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition-colors"
              >
                Facebook
              </a>
            )}
            {settings.social.linkedinUrl && (
              <a
                href={settings.social.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition-colors"
              >
                LinkedIn
              </a>
            )}
            {settings.social.youtubeUrl && (
              <a
                href={settings.social.youtubeUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition-colors"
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
