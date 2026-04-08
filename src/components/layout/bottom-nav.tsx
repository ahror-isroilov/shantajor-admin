import { Link, useMatchRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import {
    Shield,
    HomeIcon,
    BotIcon,
    Users2Icon,
    GalleryVerticalEndIcon,
    UserCircle,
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
    { to: "/", labelKey: "nav.dashboard", icon: HomeIcon },
    { to: "/groups", labelKey: "nav.groups", icon: Users2Icon },
    { to: "/media", labelKey: "nav.media", icon: GalleryVerticalEndIcon, superOnly: true },
    { to: "/bots", labelKey: "nav.bots", icon: BotIcon },
    { to: "/users", labelKey: "nav.users", icon: Shield, superOnly: true },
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

function NavLink({ item, isActive, user, t, selection }: {
    item: NavItem;
    isActive: boolean;
    user: { username: string } | null;
    t: (key: string) => string;
    selection: () => void;
}) {
    return (
        <Link
            to={item.to as any}
            onClick={() => selection()}
            className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 shrink-0 min-w-[52px]",
                isActive ? "text-primary-600" : "text-text-tertiary hover:text-text-secondary",
            )}
        >
            {item.isProfile ? (
                <div
                    className={cn(
                        "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold uppercase transition-all duration-200",
                        isActive
                            ? "bg-primary-500 text-white scale-110"
                            : "bg-primary-100 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400",
                    )}
                    style={{ transition: "transform 0.25s cubic-bezier(0.34,1.56,0.64,1)" }}
                >
                    {user?.username.charAt(0) ?? "?"}
                </div>
            ) : (
                <div
                    className={cn("relative flex items-center justify-center", isActive && "scale-110")}
                    style={{ transition: "transform 0.25s cubic-bezier(0.34,1.56,0.64,1)" }}
                >
                    <item.icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.8} />
                </div>
            )}
            <span className={cn("text-[10px] leading-tight", isActive ? "font-semibold" : "font-medium")}>
                {t(item.labelKey)}
            </span>
        </Link>
    );
}

export function BottomNav() {
    const { t } = useTranslation();
    const { isSuper, user } = useAuth();
    const matchRoute = useMatchRoute();
    const { selection } = useHaptics();
    const keyboardOpen = useKeyboardOpen();

    const visibleItems = navItems.filter((item) => !item.superOnly || isSuper);
    const scrollableItems = visibleItems.filter((item) => !item.isProfile);
    const profileItem = visibleItems.find((item) => item.isProfile);

    const getIsActive = (item: NavItem) =>
        item.to === "/"
            ? matchRoute({ to: "/", fuzzy: false })
            : matchRoute({ to: item.to, fuzzy: true });

    return (
        <div
            className={cn(
                "lg:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-200",
                keyboardOpen && "translate-y-full",
            )}
        >
            {/* Gradient fade above nav */}
            <div
                className="h-8 pointer-events-none"
                style={{ background: "linear-gradient(to bottom, transparent, var(--color-surface))" }}
            />

            <div className="pb-[env(safe-area-inset-bottom,8px)] bg-surface">
                <div className="mx-auto max-w-md mb-2 px-2">
                    <div className="flex items-center rounded-3xl bg-white/70 dark:bg-[#1A1A1E]/90 backdrop-blur-xl border border-white/50 dark:border-white/[0.08] shadow-[0_-2px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-2px_20px_rgba(0,0,0,0.4)] overflow-hidden">

                        {/* Scrollable section */}
                        <div className="relative flex-1 min-w-0">
                            <div className="overflow-x-auto scrollbar-none py-1.5 pl-1">
                                <div className="flex items-center">
                                    {scrollableItems.map((item) => (
                                        <NavLink
                                            key={item.to}
                                            item={item}
                                            isActive={!!getIsActive(item)}
                                            user={user}
                                            t={t}
                                            selection={selection}
                                        />
                                    ))}
                                    {/* Right fade — signals more content to scroll */}
                                    <div
                                        className="w-8 shrink-0 pointer-events-none"
                                        aria-hidden
                                    />
                                </div>
                            </div>
                            {/* Blur fade on the right edge of scroll area */}
                            <div className="absolute inset-y-0 right-0 w-10 pointer-events-none bg-gradient-to-r from-transparent via-white/60 to-white/70 dark:via-[#1A1A1E]/60 dark:to-[#1A1A1E]/90" />
                        </div>

                        {/* Divider */}
                        <div className="w-px self-stretch bg-black/[0.06] dark:bg-white/[0.08] my-2 shrink-0" />

                        {/* Fixed profile tab */}
                        {profileItem && (
                            <div className="shrink-0 py-1.5 pr-1">
                                <NavLink
                                    item={profileItem}
                                    isActive={!!getIsActive(profileItem)}
                                    user={user}
                                    t={t}
                                    selection={selection}
                                />
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}