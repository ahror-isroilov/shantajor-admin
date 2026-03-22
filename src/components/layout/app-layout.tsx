import { type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { BottomNav } from "./bottom-nav";
import { MobileHeader } from "./mobile-header";
import { useTelegramBackButton } from "@/hooks/use-telegram-back-button";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  useTelegramBackButton();

  return (
    <div className="min-h-dvh bg-surface">
      <Sidebar />
      <MobileHeader />

      {/* Main content area */}
      <main className="lg:pl-60">
        <div className="mx-auto max-w-[640px] lg:max-w-4xl px-4 lg:px-8 py-6 lg:py-8 pb-28 lg:pb-8">
          {children}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}
