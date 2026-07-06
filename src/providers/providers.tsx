import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

const Providers = ({ children }: { children: React.ReactNode }) => {
    return (
        <TooltipProvider>
            <ThemeProvider
                attribute="class"
                defaultTheme="system"
                enableSystem
                disableTransitionOnChange
            >
                <NextTopLoader color="var(--primary)" showSpinner={false} />
                <Toaster position="top-right" richColors closeButton />
                {children}
            </ThemeProvider>
        </TooltipProvider>
    );
};

export default Providers;