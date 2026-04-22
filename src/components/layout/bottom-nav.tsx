import { Link, useMatchRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { motion, LayoutGroup } from "framer-motion";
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
    user: any;
    t: (key: string) => string;
    selection: () => void;
    compact: boolean;
}) {
    return (
        <Link
            to={item.to as any}
            onClick={() => selection()}
            className={cn(
                "flex-1 flex flex-col items-center justify-center min-w-0 relative rounded-full transition-transform active:scale-95",
                compact ? "py-4 px-2" : "py-3 px-2"
            )}
        >
            {/* Animated Liquid Background Pill */}
            {isActive && (
                <motion.div
                    layoutId="active-pill"
                    className="absolute inset-x-1.5 inset-y-1.5 bg-primary-500/10 dark:bg-primary-500/15 rounded-full"
                    transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                    }}
                />
            )}

            {/* Icon Wrapper - layout={false} prevents the "morphing" glitch */}
            <motion.div layout={false} className="relative z-10">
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
                            "w-6 h-6 transition-colors duration-200",
                            isActive ? "text-primary-600 dark:text-primary-400" : "text-text-tertiary",
                        )}
                        strokeWidth={isActive ? 2.2 : 1.8}
                    />
                )}
            </motion.div>

            {/* Label Wrapper - layout={false} keeps text stable during transition */}
            {!compact && (
                <motion.span
                    layout={false}
                    className={cn(
                        "text-[10px] leading-none relative z-10 transition-colors duration-200 mt-1",
                        isActive ? "font-semibold text-primary-600 dark:text-primary-400" : "font-medium text-text-tertiary",
                    )}
                >
                    {t(item.labelKey)}
                </motion.span>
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
            "px-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]",
            keyboardOpen && "translate-y-full",
        )}>
            <LayoutGroup>
                <div className={cn(
                    "flex items-stretch",
                    "rounded-full overflow-hidden",
                    "bg-white/60 dark:bg-[#1C1C1E]/70",
                    "backdrop-saturate-150 backdrop-blur-2xl",
                    "border border-white/60 dark:border-white/[0.10]",
                    "shadow-[0_8px_32px_rgba(0,0,0,0.12)]",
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
            </LayoutGroup>
        </div>
    );
}