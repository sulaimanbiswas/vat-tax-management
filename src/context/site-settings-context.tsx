"use client";

import { useQuery } from "@tanstack/react-query";
import { useTheme } from "next-themes";
import { createContext, useContext, useEffect, useMemo } from "react";
import { SiteSettingsPayload } from "@/modules/site-settings/site-settings.validation";
import { fetchPublicSiteSettings } from "@/services/site-settings.service";

const fallbackSettings: SiteSettingsPayload = {
  general: {
    siteName: "VDS TDS Management",
    shortName: "VDS TDS",
    tagline: "Bangladesh VAT & Tax Management",
    description: "Professional VAT, VDS and TDS management system.",
    siteUrl: "",
    adminEmail: "",
    supportPhone: "",
  },
  branding: {
    logoLight: "",
    logoDark: "",
    loginLogo: "",
    favicon: "",
    socialShareImage: "",
  },
  appearance: {
    primaryColor: "#4f46e5",
    primaryForegroundColor: "#ffffff",
    defaultTheme: "system",
    borderRadius: 0.625,
  },
  localization: {
    defaultLanguage: "en",
    timezone: "Asia/Dhaka",
    dateFormat: "dd MMM yyyy",
    currency: "BDT",
  },
  seo: {
    metaTitle: "VDS TDS Management",
    metaDescription: "Professional VAT, VDS and TDS management system.",
    metaKeywords: "VAT, VDS, TDS, Mushak, Bangladesh",
    allowSearchIndexing: false,
  },
  footer: { copyrightText: "", privacyPolicyUrl: "", termsUrl: "" },
  social: { facebookUrl: "", linkedinUrl: "", youtubeUrl: "" },
};

interface SiteSettingsContextValue {
  settings: SiteSettingsPayload;
  isLoading: boolean;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: fallbackSettings,
  isLoading: true,
});

export function SiteSettingsProvider({
  children,
  initialSettings,
}: {
  children: React.ReactNode;
  initialSettings: SiteSettingsPayload;
}) {
  const { setTheme } = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ["public-site-settings"],
    queryFn: fetchPublicSiteSettings,
    retry: 1,
    staleTime: 60_000,
  });
  const settings = data?.data || initialSettings;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--primary", settings.appearance.primaryColor);
    root.style.setProperty(
      "--sidebar-primary",
      settings.appearance.primaryColor,
    );
    root.style.setProperty(
      "--primary-foreground",
      settings.appearance.primaryForegroundColor,
    );
    root.style.setProperty(
      "--sidebar-primary-foreground",
      settings.appearance.primaryForegroundColor,
    );
    root.style.setProperty(
      "--radius",
      `${settings.appearance.borderRadius}rem`,
    );
    root.lang = settings.localization.defaultLanguage;

    if (!window.localStorage.getItem("theme")) {
      setTheme(settings.appearance.defaultTheme);
      // next-themes persists setTheme calls. Keep automatic defaults free of user overrides.
      window.localStorage.removeItem("theme");
    }
  }, [settings, setTheme]);

  const value = useMemo(() => ({ settings, isLoading }), [settings, isLoading]);
  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export const useSiteSettings = () => useContext(SiteSettingsContext);
