import { Link, useMatchRoute } from "@tanstack/react-router";
import { HomeSmile, UserRounded, UsersGroupRounded, SmileSquare } from "@solar-icons/react";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { motion, LayoutGroup, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";

interface NavItem {
    to: string;
    labelKey: string;
    icon: React.ElementType;
    superOnly?: boolean;
    isProfile?: boolean;
    index: number;
}

const navItems: NavItem[] = [
    { to: "/",        labelKey: "nav.dashboard",    icon: HomeSmile,        index: 0 },
    { to: "/groups",  labelKey: "nav.groups",       icon: UsersGroupRounded, index: 1 },
    { to: "/bots",    labelKey: "nav.bots",         icon: SmileSquare,      index: 2 },
    { to: "/profile", labelKey: "nav.profileLabel", icon: UserRounded,      isProfile: true, index: 3 },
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

function NavItem({ item, isActive, activeIndex, user, t, selection, compact }: {
    item: NavItem;
    isActive: boolean;
    activeIndex: number;
    user: any;
    t: (key: string) => string;
    selection: () => void;
    compact: boolean;
}) {
    const handleClick = () => {
        selection();
        if (!isActive) {
            // Store where we're coming FROM so the destination can slide correctly.
            sessionStorage.setItem("tab_from_index", String(activeIndex));
        }
    };

    return (
        <Link
            to={item.to as any}
            onClick={handleClick}
            className={cn(
                "flex-1 flex flex-col items-center justify-center min-w-0 relative rounded-full transition-transform active:scale-95",
                compact ? "py-4 px-2" : "py-3 px-2"
            )}
        >
            {/* 1. Use AnimatePresence for the pill to ensure clean entry/exit */}
            <AnimatePresence>
                {isActive && (
                    <motion.div
                        layoutId="active-pill"
                        // Ensure it's below the icons
                        className="absolute inset-x-1.5 inset-y-1.5 bg-primary-500/10 dark:bg-primary-500/15 rounded-full z-0"
                        transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 32,
                        }}
                    />
                )}
            </AnimatePresence>

            {/* 2. Standard div instead of motion.div for icons to avoid layout calculations */}
            <div className="relative z-10 flex flex-col items-center">
                <div key={item.to + "-icon-box"}>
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
                            size={24}
                            weight={isActive ? "BoldDuotone" : "LineDuotone"}
                            className={cn(
                                "transition-colors duration-200",
                                isActive ? "text-primary-600 dark:text-primary-400" : "text-text-tertiary",
                            )}
                        />
                    )}
                </div>

                {!compact && (
                    <span
                        className={cn(
                            "text-[10px] leading-none transition-colors duration-200 mt-1",
                            isActive ? "font-semibold text-primary-600 dark:text-primary-400" : "font-medium text-text-tertiary",
                        )}
                    >
                        {t(item.labelKey)}
                    </span>
                )}
            </div>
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

    const activeIndex = visibleItems.find((item) => getIsActive(item))?.index ?? 0;

    return (
        <div className={cn(
            "lg:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-300",
            "px-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]",
            keyboardOpen && "translate-y-full",
        )}>
            {/* 3. LayoutGroup is the only wrapper needed for the layoutId to work */}
            <LayoutGroup id="bottom-bar">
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
                            activeIndex={activeIndex}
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