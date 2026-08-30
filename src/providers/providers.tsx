import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/context/auth-context";
import QueryProvider from "./query-provider";
import { SiteSettingsProvider } from "@/context/site-settings-context";

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <QueryProvider>
      <AuthProvider>
        <TooltipProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <SiteSettingsProvider>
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
