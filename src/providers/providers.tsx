import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/auth-context";
import QueryProvider from "./query-provider";
import { SiteSettingsProvider } from "@/context/site-settings-context";

import type { SiteSettingsPayload } from "@/modules/site-settings/site-settings.validation";

const Providers = ({
  children,
  settings,
}: {
  children: React.ReactNode;
  settings: SiteSettingsPayload;
}) => {
  return (
    <QueryProvider>
      <AuthProvider>
        <TooltipProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme={settings.appearance.defaultTheme}
            enableSystem
            disableTransitionOnChange
          >
            <SiteSettingsProvider initialSettings={settings}>
              <NextTopLoader color="var(--primary)" showSpinner={false} />
              <Toaster position="top-right" richColors closeButton />
              {children}
            </SiteSettingsProvider>
          </ThemeProvider>
        </TooltipProvider>
      </AuthProvider>
    </QueryProvider>
  );
};

export default Providers;
