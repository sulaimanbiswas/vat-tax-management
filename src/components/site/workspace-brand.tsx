"use client";

import Image from "next/image";
import Link from "next/link";
import { useSiteSettings } from "@/context/site-settings-context";

export function WorkspaceBrand({
  companyName,
  login = false,
}: {
  companyName: string;
  login?: boolean;
}) {
  const { settings } = useSiteSettings();
  const { branding, general } = settings;
  const logo =
    (login && branding.loginLogo) || branding.logoLight || branding.logoDark;

  return (
    <Link
      href="/"
      prefetch={false}
      className="inline-flex min-w-0 items-center gap-3 rounded-md"
    >
      {logo ? (
        <Image
          src={logo}
          alt=""
          width={48}
          height={40}
          unoptimized
          className="h-10 w-12 shrink-0 object-contain"
        />
      ) : (
        <span
          aria-hidden="true"
          className="grid h-10 w-12 shrink-0 place-items-center rounded-lg bg-[#004aa5] text-[17px] font-black tracking-tight text-white"
        >
          {companyName.slice(0, 3).toUpperCase()}
        </span>
      )}
      <span className="min-w-0 leading-tight">
        <span className="block text-[13px] font-bold text-[#132740] sm:text-sm">
          {companyName}
        </span>
        <span className="mt-1 block text-[11px] font-medium text-[#52657b]">
          {general.shortName}
        </span>
      </span>
    </Link>
  );
}

export function WorkspaceFooter({ login = false }: { login?: boolean }) {
  const { settings } = useSiteSettings();
  const { footer, general, localization } = settings;

  return (
    <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 text-xs leading-5 text-[#52657b]">
      <span>{footer.copyrightText || general.siteName}</span>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {general.supportPhone && (
          <a href={`tel:${general.supportPhone.replace(/[^+\d]/g, "")}`}>
            {general.supportPhone}
          </a>
        )}
        {!login && footer.privacyPolicyUrl && (
          <a
            href={footer.privacyPolicyUrl}
            className="rounded-sm hover:text-[#004aa5] hover:underline"
          >
            Privacy policy
          </a>
        )}
        {!login && footer.termsUrl && (
          <a
            href={footer.termsUrl}
            className="rounded-sm hover:text-[#004aa5] hover:underline"
          >
            Terms of service
          </a>
        )}
        <span>
          {login
            ? localization.timezone
            : `${localization.currency} · ${localization.timezone}`}
        </span>
      </div>
    </div>
  );
}
