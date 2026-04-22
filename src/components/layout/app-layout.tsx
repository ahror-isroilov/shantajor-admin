import { type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";
import { useTelegramBackButton } from "@/hooks/use-telegram-back-button";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
    children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    useTelegramBackButton();
    return (
        <div className="min-h-dvh bg-surface">
            <Sidebar />

            <main className="lg:pl-[272px] relative z-10">
                <div
                    className={cn(
                        "mx-auto max-w-[640px] lg:max-w-4xl px-4 lg:px-8 lg:py-8 lg:pt-8",
                        "pb-28 lg:pb-8",
                    )}
                    style={{
                        paddingTop: "max(calc(var(--tg-safe-top, 0px) + 24px), calc(env(safe-area-inset-top, 0px) + 24px), 24px)",
                    }}
                >
                    {children}
                </div>
            </main>

            <BottomNav />
        </div>
    );
}