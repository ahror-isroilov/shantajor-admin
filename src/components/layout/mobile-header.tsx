import { LogOut } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import {
    DropdownMenu,
    DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { useLogoutDialog } from "./logout-dialog";

export function MobileHeader() {
    const { user } = useAuth();
    const logoutDialog = useLogoutDialog();

    return (
        <>
            <header
                className="lg:hidden sticky top-0 z-30 bg-surface/80 dark:bg-[#111113]/90 backdrop-blur-lg border-b border-border-subtle transform-gpu"
                style={{
                    // Cover all bases:
                    // 1. --tg-safe-top: set by our JS from safeAreaInset + contentSafeAreaInset events
                    // 2. --tg-content-safe-area-inset-top: injected by twa-dev SDK automatically
                    // 3. env(safe-area-inset-top): standard iOS notch (may be 0 in Telegram)
                    paddingTop: "max(var(--tg-safe-top, 0px), var(--tg-content-safe-area-inset-top, 0px), env(safe-area-inset-top, 0px))",
                }}
            >
                <div className="flex items-center justify-between px-4 h-14 max-w-[640px] mx-auto">
                    {/* Logo — tapping navigates home */}
                    <Link to="/" className="flex items-center gap-2.5 h-16 shrink-0 active:opacity-70 transition-opacity">
                        <div className="w-8 h-8 rounded-xl bg-primary-500 flex items-center justify-center">
                            <svg
                                viewBox="0 0 32 32"
                                className="w-5 h-5"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <path
                                    d="M16 6C12 10 10 14 10 17a6 6 0 0012 0c0-3-2-7-6-11z"
                                    fill="white"
                                    opacity="0.95"
                                />
                                <circle cx="14" cy="17" r="1.2" fill="#F97316" />
                                <circle cx="18" cy="17" r="1.2" fill="#F97316" />
                                <path
                                    d="M13.5 20.5Q16 22 18.5 20.5"
                                    stroke="#F97316"
                                    strokeWidth="1"
                                    strokeLinecap="round"
                                    fill="none"
                                />
                            </svg>
                        </div>
                        <span className="text-base font-semibold tracking-tight font-display">
              Shantajor
            </span>
                    </Link>

                    {/* User */}
                    <DropdownMenu
                        trigger={
                            <button className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-xs font-semibold uppercase focus-ring">
                                {user?.username.charAt(0) ?? "?"}
                            </button>
                        }
                    >
                        <div className="px-3 py-2 border-b border-border-subtle">
                            <div className="text-sm font-medium text-text-primary">
                                {user?.username}
                            </div>
                            <div className="text-[11px] text-text-tertiary">
                                {user?.role === "SUPER_ADMIN" ? "Super Admin" : "Owner"}
                            </div>
                        </div>
                        <DropdownMenuItem onClick={logoutDialog.show}>
                            <LogOut className="w-4 h-4" />
                            Sign out
                        </DropdownMenuItem>
                    </DropdownMenu>
                </div>
            </header>

            <logoutDialog.Dialog />
        </>
    );
}