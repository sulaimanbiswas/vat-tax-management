import NextTopLoader from "nextjs-toploader";
import { ThemeProvider } from "./theme-provider";
import { Toaster } from "@/components/ui/sonner";

const Providers = ({ children }: { children: React.ReactNode }) => {
    return (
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
    );
};

export default Providers;