"use client";

// import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { FloatingPaths } from "@/components/ui/floating-paths";
import { ChevronLeftIcon } from "lucide-react";
import Link from "next/link";
import { useSiteSettings } from "@/context/site-settings-context";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { settings } = useSiteSettings();
  const loginLogo = settings.branding.loginLogo || settings.branding.logoLight;
  return (
    <main className="relative md:h-screen md:overflow-hidden lg:grid lg:grid-cols-2">
      <div className="relative flex min-h-screen flex-col justify-center px-8">
        <Link
          className="absolute top-7 left-7 flex items-center gap-2 font-semibold"
          href="/"
        >
          {loginLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={loginLogo} alt="" className="size-9 object-contain" />
          ) : (
            <ChevronLeftIcon />
          )}
          {settings.general.shortName}
        </Link>
        {children}
        {/* <AnimatedThemeToggler mode="switch" className="absolute bottom-5 right-5" fromCenter /> */}
      </div>
      <div className="relative hidden h-full flex-col border-r bg-secondary p-10 lg:flex dark:bg-secondary/20">
        <div className="absolute inset-0 bg-linear-to-b from-transparent via-transparent to-background" />
        <div className="absolute inset-0">
          <FloatingPaths position={1} />
          <FloatingPaths position={-1} />
        </div>
      </div>
    </main>
  );
};

export default Layout;
