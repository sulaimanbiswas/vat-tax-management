import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  FileCheck2,
  MapPin,
  ReceiptText,
  ShieldCheck,
} from "lucide-react";
import {
  WorkspaceBrand,
  WorkspaceFooter,
} from "@/components/site/workspace-brand";
import {
  YkkFactoryPhoto
} from "@/components/site/ykk-factory-photo";
import { hasActiveSession } from "@/modules/auth/auth-session";

const workspaceTitle = "VDS & TDS Management | YKK Bangladesh";
const workspaceDescription =
  "The VDS and TDS management workspace for YKK Bangladesh Pte. Ltd.";

export const metadata: Metadata = {
  title: { absolute: workspaceTitle },
  description: workspaceDescription,
  openGraph: { title: workspaceTitle, description: workspaceDescription },
  twitter: { title: workspaceTitle, description: workspaceDescription },
};

const features = [
  {
    icon: ReceiptText,
    title: "Supplier deductions",
    description: "Maintain supplier records and record VDS and TDS deductions.",
  },
  {
    icon: FileCheck2,
    title: "Statutory documents",
    description:
      "Manage treasury challans, Mushak 6.6, TDS certificates and return records.",
  },
  {
    icon: ShieldCheck,
    title: "Access and traceability",
    description:
      "Manage role-based permissions and review activity logs and sign-in history.",
  },
];

export default async function Home() {
  const signedIn = await hasActiveSession();
  const workspaceHref = signedIn ? "/dashboard" : "/login";
  const workspaceLabel = signedIn ? "Go to Dashboard" : "Sign in";

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-[#132740]">
      <header className="border-b border-[#dce5ef] bg-white">
        <div className="mx-auto flex min-h-[76px] max-w-[1336px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <WorkspaceBrand />

          <Link
            href={workspaceHref}
            prefetch={false}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-[#c5d7ef] px-3 text-xs font-semibold text-[#00478f] transition-colors hover:border-[#004aa5] hover:bg-[#ecf4fe] sm:px-4 sm:text-sm"
          >
            {workspaceLabel}
            <ArrowRight className="hidden size-4 sm:block" aria-hidden="true" />
          </Link>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-[1336px] items-center gap-8 px-5 pt-10 pb-11 sm:px-8 sm:pt-14 sm:pb-14 lg:grid-cols-[0.88fr_1.12fr] lg:gap-12 lg:px-12 lg:pt-16 lg:pb-17">
          <div>
            <p className="mb-5 flex items-center gap-2.5 text-xs font-bold tracking-[0.14em] text-[#0052a7] uppercase">
              <span className="h-px w-6 bg-[#0052a7]" aria-hidden="true" />
              Finance &amp; Compliance
            </p>
            <h1 className="text-[clamp(2.75rem,5.5vw,5.25rem)] leading-[0.98] font-semibold tracking-[-0.075em]">
              VDS &amp; TDS{" "}
              <span className="block text-[#0052a7]">Management</span>
            </h1>
            <p className="mt-6 max-w-[38ch] text-base leading-7 text-[#4e627a] sm:text-lg sm:leading-8">
              Manage supplier deductions, treasury challans and statutory
              documents in one workspace for YKK Bangladesh.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                href={workspaceHref}
                prefetch={false}
                className="inline-flex min-h-12 items-center gap-3 rounded-lg bg-[#004aa5] px-5 text-sm font-semibold text-white shadow-[0_8px_18px_rgba(0,74,165,0.16)] transition-colors hover:bg-[#063a7a]"
              >
                {workspaceLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <a
                href="#workspace"
                className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold text-[#24435f] hover:text-[#004aa5] hover:underline"
              >
                Explore workspace
              </a>
            </div>
          </div>

          <figure className="relative isolate flex min-h-[290px] flex-col justify-end overflow-hidden rounded-2xl bg-[#0b2643] shadow-[0_16px_36px_rgba(19,39,64,0.14)] sm:min-h-[390px] lg:min-h-[445px]">
            <YkkFactoryPhoto />
            <figcaption className="relative flex flex-wrap items-end justify-between gap-3 bg-linear-to-t from-[#071b2f] via-[#071b2f]/85 to-transparent px-5 pt-20 pb-5 text-white sm:px-7 sm:pb-6">
              <div>
                <p className="text-[16px] font-semibold tracking-tight sm:text-lg">
                  YKK Bangladesh Pte. Ltd.
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#d4e3f2] sm:text-sm">
                  <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                  Dhaka Export Processing Zone, Savar
                </p>
              </div>
            </figcaption>
          </figure>
        </section>

        <section
          id="workspace"
          aria-labelledby="workspace-title"
          className="scroll-mt-6 border-y border-[#dce5ef] bg-white"
        >
          <div className="mx-auto max-w-[1336px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
            <h2
              id="workspace-title"
              className="text-2xl font-semibold tracking-[-0.035em] sm:text-[30px]"
            >
              Inside the workspace
            </h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
              {features.map(({ icon: Icon, title, description }) => (
                <li
                  key={title}
                  className="rounded-xl border border-[#dce5ef] bg-[#f8fafd] p-5 lg:p-6"
                >
                  <span className="mb-4 grid size-10 place-items-center rounded-lg bg-[#e7f0fc] text-[#004aa5]">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-semibold tracking-tight">{title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#4e627a]">
                    {description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>


      </main>

      <footer className="border-t border-[#dce5ef] bg-white">
        <div className="mx-auto max-w-[1336px] px-5 py-5 sm:px-8 lg:px-12">
          <WorkspaceFooter />
        </div>
      </footer>
    </div>
  );
}
