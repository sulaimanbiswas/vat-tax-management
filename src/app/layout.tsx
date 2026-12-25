import type { Metadata } from "next";
import { connection } from "next/server";
import { cache } from "react";
import "./globals.css";
import "./geist-fonts.css";
import Providers from "@/providers/providers";
import dbConnect from "@/config/dbConnect";
import siteSettingsServices, {
  getDefaultSiteSettings,
} from "@/modules/site-settings/site-settings.service";
import { publicSiteSettings } from "@/modules/site-settings/site-settings.validation";

const loadSiteSettings = cache(async () => {
  await connection();
  try {
    await dbConnect();
    return publicSiteSettings(await siteSettingsServices.getSiteSettings());
  } catch {
    return publicSiteSettings(getDefaultSiteSettings());
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const { general, branding, seo } = await loadSiteSettings();
  const title = seo.metaTitle || general.siteName;
  const description = seo.metaDescription || general.description;
  const image = branding.socialShareImage || "/og.png";
  const appUrl = new URL(process.env.APP_URL || "http://localhost:3000");
  const siteUrl = URL.parse(general.siteUrl || "", appUrl);
  return {
    metadataBase:
      siteUrl && ["http:", "https:"].includes(siteUrl.protocol)
        ? siteUrl
        : appUrl,
    title: { default: title, template: `%s | ${title}` },
    description,
    keywords: seo.metaKeywords
      ?.split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean),
    robots: { index: seo.allowSearchIndexing, follow: seo.allowSearchIndexing },
    icons: { icon: branding.favicon || "/favicon.ico" },
    openGraph: {
      title,
      description,
      images: [image],
      type: "website",
      siteName: general.siteName,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await loadSiteSettings();
  return (
    <html
      lang={settings.localization.defaultLanguage}
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <body className="flex min-h-full flex-col">
        <Providers settings={settings}>{children}</Providers>
      </body>
    </html>
  );
}
