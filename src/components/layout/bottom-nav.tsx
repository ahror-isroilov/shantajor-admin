import { Link, useMatchRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import {
    HomeIcon, BotIcon, Users2Icon, UserCircle,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";

interface NavItem {
    to: string;
    labelKey: string;
    icon: React.ElementType;
    superOnly?: boolean;
    isProfile?: boolean;
}

const navItems: NavItem[] = [
    { to: "/",        labelKey: "nav.dashboard",   icon: HomeIcon },
    { to: "/groups",  labelKey: "nav.groups",       icon: Users2Icon },
    { to: "/bots",    labelKey: "nav.bots",         icon: BotIcon },
    { to: "/profile", labelKey: "nav.profileLabel", icon: UserCircle, isProfile: true },
];

function useKeyboardOpen() {
    const [keyboardOpen, setKeyboardOpen] = useState(false);
    useEffect(() => {
        const onFocusIn = (e: FocusEvent) => {
            const tag = (e.target as HTMLElement)?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") setKeyboardOpen(true);
        };
        const onFocusOut = () => {
            setTimeout(() => {
                const tag = document.activeElement?.tagName;
                if (tag !== "INPUT" && tag !== "TEXTAREA") setKeyboardOpen(false);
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

function NavItem({ item, isActive, user, t, selection, compact }: {
    item: NavItem;
    isActive: boolean;
    user: { username: string } | null;
    t: (key: string) => string;
    selection: () => void;
    compact: boolean;
}) {
    return (
        <Link
            to={item.to as any}
            onClick={() => selection()}
            className={cn("flex-1 flex flex-col items-center justify-center min-w-0 relative", compact ? "gap-0 py-[15px] px-2" : "gap-1 py-[11px] px-2")}
        >
            {/* Active background pill */}
            {isActive && (
                <div className="absolute inset-x-1 inset-y-1 rounded-[24px] bg-primary-500/10 dark:bg-primary-500/15" />
            )}

            {/* Icon */}
            <div className="relative z-10">
                {item.isProfile ? (
                    <div className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold uppercase transition-all duration-200",
                        isActive
                            ? "bg-primary-500 text-white"
                            : "bg-primary-100 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400",
                    )}>
                        {user?.username.charAt(0) ?? "?"}
                    </div>
                ) : (
                    <item.icon
                        className={cn(
                            "w-6 h-6 transition-all duration-200",
                            isActive ? "text-primary-600 dark:text-primary-400" : "text-text-tertiary",
                        )}
                        strokeWidth={isActive ? 2.2 : 1.8}
                    />
                )}
            </div>

            {/* Label — hidden in compact mode (5+ items) */}
            {!compact && (
                <span className={cn(
                    "text-[10px] leading-none relative z-10 transition-colors duration-200",
                    isActive ? "font-semibold text-primary-600 dark:text-primary-400" : "font-medium text-text-tertiary",
                )}>
                    {t(item.labelKey)}
                </span>
            )}
        </Link>
    );
}

export function BottomNav() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const matchRoute = useMatchRoute();
    const { selection } = useHaptics();
    const keyboardOpen = useKeyboardOpen();

    const visibleItems = navItems;

    const getIsActive = (item: NavItem) =>
        item.to === "/"
            ? matchRoute({ to: "/", fuzzy: false })
            : matchRoute({ to: item.to, fuzzy: true });

    return (
        <div className={cn(
            "lg:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-300",
            keyboardOpen && "translate-y-full",
        )}>
            <div style={{ paddingBottom: "max(env(safe-area-inset-bottom, 0px), 8px)" }}>
                <div className="px-4 mb-2">
                    {/* Frosted glass pill */}
                    <div className={cn(
                        "flex items-stretch translate-y-[10%]",
                        "rounded-[28px] overflow-hidden",
                        "bg-white/60 dark:bg-[#1C1C1E]/70",
                        "backdrop-saturate-150",
                        "backdrop-blur-2xl",
                        "border border-white/60 dark:border-white/[0.10]",
                        "shadow-[0_4px_24px_rgba(0,0,0,0.08),0_1px_4px_rgba(0,0,0,0.04)]",
                        "dark:shadow-[0_4px_24px_rgba(0,0,0,0.35)]",
                    )}>
                        {visibleItems.map((item) => (
                            <NavItem
                                key={item.to}
                                item={item}
                                isActive={!!getIsActive(item)}
                                user={user}
                                t={t}
                                selection={selection}
                                compact={visibleItems.length > 4}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}