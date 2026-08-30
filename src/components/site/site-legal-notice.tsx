"use client";

import { useSiteSettings } from "@/context/site-settings-context";

export default function SiteLegalNotice() {
  const { settings } = useSiteSettings();
  const hasLinks = settings.footer.termsUrl || settings.footer.privacyPolicyUrl;
  if (!hasLinks) return null;

  return (
    <p className="mt-8 text-sm text-muted-foreground">
      By continuing, you agree to our{" "}
      {settings.footer.termsUrl && (
        <a
          className="underline underline-offset-4 hover:text-primary"
          href={settings.footer.termsUrl}
          target="_blank"
          rel="noreferrer"
        >
          Terms of Service
        </a>
      )}
      {settings.footer.termsUrl && settings.footer.privacyPolicyUrl && " and "}
      {settings.footer.privacyPolicyUrl && (
        <a
          className="underline underline-offset-4 hover:text-primary"
          href={settings.footer.privacyPolicyUrl}
          target="_blank"
          rel="noreferrer"
        >
          Privacy Policy
        </a>
      )}
      .
    </p>
  );
}
