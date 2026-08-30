import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Providers from "@/providers/providers";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
