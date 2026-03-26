import { Link, useMatchRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
    Shield,
    HomeIcon,
    BotIcon,
    Users2Icon,
    GalleryVerticalEndIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";

interface NavItem {
    to: string;
    label: string;
    icon: React.ElementType;
    superOnly?: boolean;
}

const navItems: NavItem[] = [
    { to: "/", label: "Home", icon: HomeIcon },
    { to: "/groups", label: "Groups", icon: Users2Icon },
    { to: "/media", label: "Media", icon: GalleryVerticalEndIcon, superOnly: true },
    { to: "/bots", label: "Bots", icon: BotIcon },
    { to: "/users", label: "Users", icon: Shield, superOnly: true },
];

// Returns true when a text input or textarea is focused (keyboard is open).
// visualViewport events don't fire in Telegram's WebView when the keyboard opens,
// and WebApp.onEvent('viewportChanged') only fires for app resize, not keyboard.
// Focus tracking is the only reliable cross-environment signal.
function useKeyboardOpen() {
    const [keyboardOpen, setKeyboardOpen] = useState(false);

    useEffect(() => {
        const onFocusIn = (e: FocusEvent) => {
            const tag = (e.target as HTMLElement)?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") {
                setKeyboardOpen(true);
            }
        };

        const onFocusOut = () => {
            // Small delay so the nav doesn't flash back during field-to-field jumps
            setTimeout(() => {
                const active = document.activeElement;
                const tag = active?.tagName;
                if (tag !== "INPUT" && tag !== "TEXTAREA") {
                    setKeyboardOpen(false);
                }
            }, 100);
        };

        document.addEventListener("focusin", onFocusIn);
        document.addEventListener("focusout", onFocusOut);
        return () => {
            document.removeEventListener("focusin", onFocusIn);
            document.removeEventListener("focusout", onFocusOut);
        };
    }, []);

    return keyboardOpen;
}

export function BottomNav() {
    const { isSuper } = useAuth();
    const matchRoute = useMatchRoute();
    const { selection } = useHaptics();
    const keyboardOpen = useKeyboardOpen();

    const visibleItems = navItems.filter((item) => !item.superOnly || isSuper);

    const isProfilePage = matchRoute({ to: "/profile" as any });
    const isHistoryPage = matchRoute({ to: "/subscription-history" as any });
    const hideNav = keyboardOpen || isProfilePage || isHistoryPage;

    return (
        <div
            className={cn(
                "lg:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-200",
                hideNav && "translate-y-full",
            )}
        >
            {/* Gradient fade */}
            <div
                className="h-8 pointer-events-none"
                style={{
                    background: "linear-gradient(to bottom, transparent, var(--color-surface))",
                }}
            />
            <div className="px-4 pb-[env(safe-area-inset-bottom,8px)] bg-surface">
                <nav className="mx-auto max-w-md rounded-3xl mb-2 px-2 py-1.5 flex items-center justify-around bg-white/70 dark:bg-[#1A1A1E]/90 backdrop-blur-xl border border-white/50 dark:border-white/[0.08] shadow-[0_-2px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-2px_20px_rgba(0,0,0,0.4)]">
                    {visibleItems.map((item) => {
                        const isActive =
                            item.to === "/"
                                ? matchRoute({ to: "/", fuzzy: false })
                                : matchRoute({ to: item.to, fuzzy: true });

                        return (
                            <Link
                                key={item.to}
                                to={item.to}
                                onClick={() => selection()}
                                className={cn(
                                    "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 min-w-[52px]",
                                    isActive
                                        ? "text-primary-600"
                                        : "text-text-tertiary hover:text-text-secondary",
                                )}
                            >
                                <div
                                    className={cn(
                                        "relative flex items-center justify-center",
                                        isActive && "scale-110",
                                    )}
                                    style={{
                                        transition: "transform 0.25s cubic-bezier(0.34,1.56,0.64,1)",
                                    }}
                                >
                                    <item.icon
                                        className="w-5 h-5"
                                        strokeWidth={isActive ? 2.2 : 1.8}
                                    />
                                </div>
                                <span
                                    className={cn(
                                        "text-[10px] leading-tight",
                                        isActive ? "font-semibold" : "font-medium",
                                    )}
                                >
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}