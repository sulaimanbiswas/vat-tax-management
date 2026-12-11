"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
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
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { setTheme } = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ["public-site-settings"],
    queryFn: fetchPublicSiteSettings,
    retry: 1,
    staleTime: 60_000,
  });
  const settings = data?.data || fallbackSettings;

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--primary", settings.appearance.primaryColor);
    root.style.setProperty(
      "--primary-foreground",
      settings.appearance.primaryForegroundColor,
    );
    root.style.setProperty(
      "--radius",
      `${settings.appearance.borderRadius}rem`,
    );
    root.lang = settings.localization.defaultLanguage;

    const storedTheme = window.localStorage.getItem("theme");
    if (!storedTheme) setTheme(settings.appearance.defaultTheme);
  }, [settings, setTheme]);

  useEffect(() => {
    const baseTitle = settings.seo.metaTitle || settings.general.siteName;
    const routeName = pathname
      .split("/")
      .filter(Boolean)
      .pop()
      ?.replaceAll("-", " ");
    document.title = routeName
      ? `${routeName.replace(/\b\w/g, (letter) => letter.toUpperCase())} | ${baseTitle}`
      : baseTitle;

    let favicon = document.querySelector<HTMLLinkElement>(
      "link[data-site-favicon]",
    );
    if (settings.branding.favicon) {
      if (!favicon) {
        favicon = document.createElement("link");
        favicon.rel = "icon";
        favicon.dataset.siteFavicon = "true";
        document.head.appendChild(favicon);
      }
      favicon.href = settings.branding.favicon;
    } else {
      favicon?.remove();
    }

    const setManagedMeta = (
      attribute: "name" | "property",
      key: string,
      content?: string,
    ) => {
      // Never mutate metadata rendered by Next.js. Removing a framework-owned
      // head node can make React's later cleanup call removeChild on a null
      // parent during navigation or Turbopack refreshes.
      let element = document.querySelector<HTMLMetaElement>(
        `meta[data-site-managed="${key}"]`,
      );
      if (!content) {
        element?.remove();
        return;
      }
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, key);
        element.dataset.siteManaged = key;
        document.head.appendChild(element);
      }
      element.content = content;
    };
    setManagedMeta(
      "name",
      "description",
      settings.seo.metaDescription || settings.general.description,
    );
    setManagedMeta("name", "keywords", settings.seo.metaKeywords);
    setManagedMeta(
      "name",
      "robots",
      settings.seo.allowSearchIndexing ? "index, follow" : "noindex, nofollow",
    );
    setManagedMeta("property", "og:image", settings.branding.socialShareImage);

    let canonical = document.querySelector<HTMLLinkElement>(
      "link[data-site-canonical]",
    );
    if (settings.general.siteUrl) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        canonical.dataset.siteCanonical = "true";
        document.head.appendChild(canonical);
      }
      canonical.href = `${settings.general.siteUrl.replace(/\/$/, "")}${pathname}`;
    } else {
      canonical?.remove();
    }
  }, [pathname, settings]);

  const value = useMemo(() => ({ settings, isLoading }), [settings, isLoading]);
  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export const useSiteSettings = () => useContext(SiteSettingsContext);
