import type { Metadata } from "next";
import "./globals.css";
import "./geist-fonts.css";
import Providers from "@/providers/providers";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
  title: {
    default: "VATTax — Compliance, under control.",
    template: "%s | VATTax",
  },
  description:
    "A focused operating system for VAT, VDS and TDS compliance in Bangladesh.",
  keywords: ["VAT", "VDS", "TDS", "Bangladesh", "tax compliance"],
  openGraph: {
    title: "VAT, VDS & TDS—under control.",
    description: "Compliance operations for Bangladesh.",
    images: [{ url: "/og.png", width: 1731, height: 869 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "VAT, VDS & TDS—under control.",
    description: "Compliance operations for Bangladesh.",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
