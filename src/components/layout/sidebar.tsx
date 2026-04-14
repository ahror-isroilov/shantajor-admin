import { Link, useMatchRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { HomeIcon, Users2, Image, Bot, Shield, Settings } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { useMySubscription } from "@/hooks";
import { cn } from "@/lib/utils";

interface NavItem {
    to: string;
    labelKey: string;
    icon: React.ElementType;
    superOnly?: boolean;
}

const navItems: NavItem[] = [
    { to: "/",        labelKey: "nav.dashboard", icon: HomeIcon },
    { to: "/groups",  labelKey: "nav.groups",    icon: Users2 },
    { to: "/media",   labelKey: "nav.media",     icon: Image,   superOnly: true },
    { to: "/bots",    labelKey: "nav.bots",      icon: Bot },
    { to: "/users",   labelKey: "nav.users",     icon: Shield,  superOnly: true },
    { to: "/profile", labelKey: "nav.settings",  icon: Settings },
];

export function Sidebar() {
    const { t } = useTranslation();
    const { user, isSuper } = useAuth();
    const { data: sub } = useMySubscription();
    const matchRoute = useMatchRoute();

    const visibleItems = navItems.filter((item) => !item.superOnly || isSuper);
    const displayName = user?.telegramName || user?.username || "—";
    const initials = displayName.slice(0, 1).toUpperCase();
    const planName = sub?.plan ? sub.plan.charAt(0) + sub.plan.slice(1).toLowerCase() : "Free";

    // Corner size in px — increase for more rounded outward corners
    const C = 64;

    return (
        <aside
            className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30"
            style={{ filter: "drop-shadow(12px 0 24px rgba(0,0,0,0.02))" }}
        >
            <div className="relative flex flex-col h-full bg-white dark:bg-[#1C1C1E] py-5 gap-4">

                {/* Top-right outward corner */}
                <svg
                    className="absolute top-0 text-white dark:text-[#1C1C1E] pointer-events-none"
                    style={{ right: -C + 1, width: C, height: C }}
                    viewBox={`0 0 ${C} ${C}`}
                    fill="currentColor"
                >
                    <path d={`M0 0 H${C} A${C} ${C} 0 0 0 0 ${C} Z`} />
                </svg>

                {/* Bottom-right outward corner */}
                <svg
                    className="absolute bottom-0 text-white dark:text-[#1C1C1E] pointer-events-none"
                    style={{ right: -C + 1, width: C, height: C }}
                    viewBox={`0 0 ${C} ${C}`}
                    fill="currentColor"
                >
                    <path d={`M0 ${C} H${C} A${C} ${C} 0 0 1 0 0 Z`} />
                </svg>

                {/* Logo — outside panels */}
                <div className="flex items-center gap-2.5 px-6 shrink-0">
                    <div className="w-8 h-8 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 shadow-sm shadow-primary-500/25">
                        <svg viewBox="0 0 32 32" className="w-5 h-5" fill="none">
                            <path d="M16 6C12 10 10 14 10 17a6 6 0 0012 0c0-3-2-7-6-11z" fill="white" opacity="0.95" />
                            <circle cx="14" cy="17" r="1.2" fill="#F97316" />
                            <circle cx="18" cy="17" r="1.2" fill="#F97316" />
                            <path d="M13.5 20.5Q16 22 18.5 20.5" stroke="#F97316" strokeWidth="1" strokeLinecap="round" fill="none" />
                        </svg>
                    </div>
                    <span className="text-base font-bold tracking-tight font-display text-text-primary">Zyrak</span>
                </div>

                {/* Profile card */}
                <div className="mx-5 shrink-0 rounded-[24px] bg-[#FFF7F0] dark:bg-[#111113] p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-base font-bold text-primary-600 dark:text-primary-400 shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-text-primary truncate">{displayName}</p>
                            <p className="text-[11px] text-text-tertiary">
                                {user?.role === "SUPER_ADMIN" ? t("profile.superAdmin") : t("profile.owner")}
                            </p>
                        </div>
                    </div>
                    <div className="mt-3">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-white dark:bg-white/[0.08] border border-black/[0.06] dark:border-white/[0.08] text-[10px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wide">
                            {planName} Plan
                        </span>
                    </div>
                </div>

                {/* Nav panel */}
                <div className="mx-5 rounded-[24px] bg-[#FFF7F0] dark:bg-[#111113]">
                    <nav className="px-3 py-3 space-y-0.5">
                        {visibleItems.map((item) => {
                            const isActive = item.to === "/"
                                ? !!matchRoute({ to: "/", fuzzy: false })
                                : !!matchRoute({ to: item.to, fuzzy: true });
                            return (
                                <Link
                                    key={item.to}
                                    to={item.to as any}
                                    className={cn(
                                        "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150",
                                        isActive
                                            ? "text-primary-600 dark:text-primary-400"
                                            : "text-text-tertiary hover:text-text-primary",
                                    )}
                                >
                                    {isActive && (
                                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-primary-500" />
                                    )}
                                    <item.icon className={cn(
                                        "w-[18px] h-[18px] shrink-0",
                                        isActive ? "text-primary-500" : "text-text-tertiary",
                                    )} />
                                    {t(item.labelKey)}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

            </div>
        </aside>
    );
}