"use client";

import { useSiteSettings } from "@/context/site-settings-context";
import {
  ArrowLeft,
  BadgeCheck,
  FileCheck2,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { settings } = useSiteSettings();
  const loginLogo = settings.branding.loginLogo || settings.branding.logoLight;

  return (
    <main className="auth-shell grid min-h-screen bg-[#f3f0e7] text-[#122019] lg:grid-cols-[0.9fr_1.1fr]">
      <section className="relative flex min-h-screen flex-col border-[#122019]/12 lg:border-r">
        <header className="flex h-[76px] items-center justify-between border-b border-[#122019]/12 px-5 sm:px-8 lg:px-12">
          <Link
            className="group inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#168d62]"
            href="/"
          >
            <span className="grid size-9 place-items-center bg-[#122019] text-[#f3f0e7]">
              {loginLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={loginLogo}
                  alt=""
                  className="size-full object-contain"
                />
              ) : (
                <ReceiptText className="size-[18px]" strokeWidth={1.8} />
              )}
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[15px] font-semibold tracking-[-0.02em]">
                {settings.general.shortName || "VATTax"}
              </span>
              <span className="mt-1 text-[8px] font-medium tracking-[0.22em] text-[#6d756f] uppercase">
                Compliance OS
              </span>
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[11px] font-semibold text-[#69756f] transition-colors hover:text-[#168d62]"
          >
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" />
            Back to site
          </Link>
        </header>

        <div className="landing-grid pointer-events-none absolute inset-x-0 top-[76px] bottom-0 opacity-40" />

        <div className="relative flex flex-1 items-center px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
          <div className="mx-auto w-full max-w-[440px]">{children}</div>
        </div>

        <footer className="relative flex flex-wrap items-center justify-between gap-3 border-t border-[#122019]/12 px-5 py-5 text-[9px] tracking-[0.09em] text-[#78837d] uppercase sm:px-8 lg:px-12">
          <span>
            © {new Date().getFullYear()} {settings.general.siteName}
          </span>
          <span>Secure access · Asia/Dhaka</span>
        </footer>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-[#0b1512] lg:block">
        <Image
          src="/login-compliance-workspace.png"
          alt="Organized compliance documents and ledger in an enterprise workspace"
          fill
          priority
          sizes="(min-width: 1024px) 55vw, 0px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(11,21,18,0.16)_0%,rgba(11,21,18,0.28)_42%,rgba(11,21,18,0.94)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(11,21,18,0.38)_0%,transparent_48%)]" />

        <div className="relative flex h-full min-h-screen flex-col justify-between p-10 xl:p-14">
          <div className="flex items-center justify-between text-[9px] font-semibold tracking-[0.2em] text-white/55 uppercase">
            <span className="flex items-center gap-2">
              <span className="size-1.5 bg-[#58d7a7]" />
              Controlled workspace
            </span>
            <span>BD / VAT · VDS · TDS</span>
          </div>

          <div className="max-w-[620px]">
            <p className="mb-5 flex items-center gap-2 text-[10px] font-semibold tracking-[0.17em] text-[#58d7a7] uppercase">
              <BadgeCheck className="size-4" /> Built for accountable teams
            </p>
            <h2 className="max-w-[590px] text-[clamp(3.2rem,5vw,5.8rem)] leading-[0.91] font-semibold tracking-[-0.065em] text-[#f3f0e7]">
              Every obligation,
              <span className="block text-[#58d7a7]">accounted for.</span>
            </h2>
            <p className="mt-6 max-w-md text-sm leading-6 text-white/58 xl:text-base xl:leading-7">
              One secure place for supplier records, deductions, approvals and
              audit-ready tax documents.
            </p>

            <div className="mt-10 grid max-w-[640px] grid-cols-3 border-y border-white/16">
              {[
                [ShieldCheck, "Role-based", "Access control"],
                [FileCheck2, "Traceable", "Document history"],
                [BadgeCheck, "Review-led", "Period close"],
              ].map(([Icon, value, label], index) => {
                const FeatureIcon = Icon as typeof ShieldCheck;
                return (
                  <div
                    key={String(value)}
                    className={`py-5 ${index ? "border-l border-white/16 pl-5" : ""}`}
                  >
                    <FeatureIcon className="mb-4 size-4 text-[#58d7a7]" />
                    <div className="text-xs font-semibold text-white">
                      {String(value)}
                    </div>
                    <div className="mt-1 text-[9px] text-white/40 uppercase">
                      {String(label)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </main>
  );
};

export default Layout;
