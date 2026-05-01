import { Link, useMatchRoute } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { HomeSmile, UsersGroupRounded, Gallery, SmileSquare, ShieldUser, SettingsMinimalistic, ServerMinimalistic } from "@solar-icons/react";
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
    { to: "/",        labelKey: "nav.dashboard", icon: HomeSmile },
    { to: "/groups",  labelKey: "nav.groups",    icon: UsersGroupRounded },
    { to: "/media",       labelKey: "nav.media",       icon: Gallery,             superOnly: true },
    { to: "/api-monitor", labelKey: "nav.apiMonitor",  icon: ServerMinimalistic,  superOnly: true },
    { to: "/bots",    labelKey: "nav.bots",      icon: SmileSquare },
    { to: "/users",   labelKey: "nav.users",     icon: ShieldUser,  superOnly: true },
    { to: "/profile", labelKey: "nav.settings",  icon: SettingsMinimalistic },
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

    return (
        <aside
            className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30"
            style={{ filter: "drop-shadow(6px 0 32px rgba(0,0,0,0.09))" }}
        >
            <div className="relative flex flex-col h-full bg-white dark:bg-[#1C1C1E] py-5 gap-4">

                {/* Inverse Outward Corners (Pixel-perfect concave curves) */}
                <svg className="absolute top-0 -right-[31px] w-8 h-8 text-white dark:text-[#1C1C1E] pointer-events-none" viewBox="0 0 32 32" fill="currentColor">
                    <path d="M0 0 H32 A32 32 0 0 0 0 32 Z" />
                </svg>
                <svg className="absolute bottom-0 -right-[31px] w-8 h-8 text-white dark:text-[#1C1C1E] pointer-events-none" viewBox="0 0 32 32" fill="currentColor">
                    <path d="M0 32 H32 A32 32 0 0 1 0 0 Z" />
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
                <div className="mx-5 shrink-0 rounded-[24px] bg-black/[0.03] dark:bg-white/[0.07] p-4 ring-1 ring-black/[0.04] dark:ring-white/[0.09]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-500/25 flex items-center justify-center text-base font-bold text-primary-600 dark:text-primary-300 shrink-0">
                            {initials}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-text-primary truncate">{displayName}</p>
                            <p className="text-[11px] text-text-secondary dark:text-[#8E97AA]">
                                {user?.role === "SUPER_ADMIN" ? t("profile.superAdmin") : t("profile.owner")}
                            </p>
                        </div>
                    </div>
                    <div className="mt-3">
                        <span className="inline-flex px-2.5 py-0.5 rounded-full bg-white dark:bg-white/[0.10] border border-black/[0.06] dark:border-white/[0.12] text-[10px] font-bold text-primary-600 dark:text-primary-300 uppercase tracking-wide">
                            {planName} Plan
                        </span>
                    </div>
                </div>

                {/* Nav panel */}
                <div className="mx-5 rounded-[24px] bg-black/[0.03] dark:bg-white/[0.07] ring-1 ring-black/[0.04] dark:ring-white/[0.09]">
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
                                            ? "text-primary-600 dark:text-primary-300"
                                            : "text-text-secondary dark:text-[#9AA3B4] hover:text-text-primary dark:hover:text-[#EEEEF4]",
                                    )}
                                >
                                    {isActive && (
                                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full bg-primary-500" />
                                    )}
                                    <item.icon
                                        size={18}
                                        weight={isActive ? "BoldDuotone" : "LineDuotone"}
                                        className={cn(isActive ? "text-primary-500 dark:text-primary-400" : "text-text-secondary dark:text-[#9AA3B4]")}
                                    />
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