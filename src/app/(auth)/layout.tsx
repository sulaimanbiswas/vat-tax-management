import Link from "next/link";
import { ArrowLeft, MapPin } from "lucide-react";
import {
  WorkspaceBrand,
  WorkspaceFooter,
} from "@/components/site/workspace-brand";
import { YkkFactoryPhoto } from "@/components/site/ykk-factory-photo";

import { getWorkspaceCompany } from "@/modules/company-settings/company-settings.service";

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const company = await getWorkspaceCompany();
  return (
    <div className="grid min-h-svh bg-white text-[#132740] lg:grid-cols-[0.96fr_1.04fr]">
      <div className="flex min-h-svh flex-col">
        <header className="flex min-h-[76px] items-center justify-between gap-4 border-b border-[#dce5ef] px-5 sm:px-8 xl:px-12">
          <WorkspaceBrand companyName={company.name} login />
          <Link
            href="/"
            prefetch={false}
            className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-md text-xs font-semibold text-[#40566f] hover:text-[#004aa5] sm:text-sm"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Home
          </Link>
        </header>

        <main className="grid flex-1 place-items-center bg-[#f4f7fb] px-5 py-10 sm:px-8 sm:py-13">
          <div className="w-full max-w-[472px] rounded-2xl border border-[#dce5ef] bg-white p-6 shadow-[0_12px_38px_rgba(19,39,64,0.06)] sm:p-10">
            {children}
          </div>
        </main>

        <footer className="border-t border-[#dce5ef] px-5 py-5 sm:px-8 xl:px-12">
          <WorkspaceFooter login />
        </footer>
      </div>

      <aside className="hidden p-3 lg:flex">
        <figure className="relative isolate flex w-full flex-col justify-end overflow-hidden rounded-2xl bg-[#0b2643]">
          <YkkFactoryPhoto login />
          <figcaption className="relative bg-linear-to-t from-[#06182b] via-[#06182b]/90 to-transparent px-9 pt-32 pb-9 text-white xl:px-12 xl:pb-12">
            {company.address && (
              <p className="flex items-center gap-2 text-sm font-medium text-[#c6e3ff]">
                <MapPin className="size-4 shrink-0" aria-hidden="true" />
                {company.address}
              </p>
            )}
            <p className="mt-4 max-w-[12ch] text-[clamp(2.5rem,4.5vw,4.8rem)] leading-[0.98] font-semibold tracking-[-0.06em]">
              {company.name}
            </p>
          </figcaption>
        </figure>
      </aside>
    </div>
  );
}
