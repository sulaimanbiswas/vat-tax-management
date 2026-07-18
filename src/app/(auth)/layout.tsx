"use client";

import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { Button } from "@/components/ui/button";
import { FloatingPaths } from "@/components/ui/floating-paths";
import { ChevronLeftIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <main className="relative md:h-screen md:overflow-hidden lg:grid lg:grid-cols-2">

            <div className="relative flex min-h-screen flex-col justify-center px-8">
                <Button className="absolute top-7 left-5" variant="ghost">
                    <Link className="flex items-center gap-1" href="/">
                        <ChevronLeftIcon data-icon="inline-start" />
                        Home
                    </Link>
                </Button>
                {children}
                <AnimatedThemeToggler mode="switch" className="absolute bottom-5 right-5" fromCenter />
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
}

export default Layout;