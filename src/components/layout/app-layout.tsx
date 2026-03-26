import { type ReactNode } from "react";
import { useMatchRoute } from "@tanstack/react-router";
import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";
import { MobileHeader } from "./mobile-header";
import { useTelegramBackButton } from "@/hooks/use-telegram-back-button";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
    children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    useTelegramBackButton();
    const matchRoute = useMatchRoute();
    const isProfile = matchRoute({ to: "/profile" as any });
    const isHistory = matchRoute({ to: "/subscription-history" as any });
    const noBottomNav = isProfile || isHistory;
    const hideHeader = isProfile || isHistory;

    return (
        <div className="min-h-dvh bg-surface">
            {/* Subtle ambient gradient layer */}
            <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
                <div className="absolute -top-24 -right-16 w-72 h-72 bg-primary-100/30 dark:bg-primary-500/[0.07] rounded-full blur-[80px]" />
                <div className="absolute top-1/2 -left-24 w-64 h-64 bg-primary-50/40 dark:bg-primary-400/[0.05] rounded-full blur-[70px]" />
                <div className="absolute -bottom-16 right-1/3 w-56 h-56 bg-primary-100/20 dark:bg-primary-500/[0.04] rounded-full blur-[60px]" />
            </div>

            <Sidebar />

            {/* Mobile header — always rendered, collapses smoothly when hidden */}
            <div className={cn(
                "lg:hidden overflow-hidden transition-all duration-200 ease-in-out",
                hideHeader ? "max-h-0 opacity-0 pointer-events-none" : "max-h-20 opacity-100",
            )}>
                <MobileHeader />
            </div>

            {/* Main content area */}
            <main className="lg:pl-60 relative z-10">
                <div className={cn(
                    "mx-auto max-w-[640px] lg:max-w-4xl px-4 lg:px-8 lg:py-8",
                    "transition-[padding] duration-200 ease-in-out",
                    hideHeader ? "pt-6" : "pt-6",
                    noBottomNav ? "pb-6" : "pb-28 lg:pb-8",
                )}>
                    {children}
                </div>
            </main>

            <BottomNav />
        </div>
    );
}