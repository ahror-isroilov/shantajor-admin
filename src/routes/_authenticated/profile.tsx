import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
    Sun, Moon, Monitor, Check, LogOut, ChevronRight,
    Crown, Globe, CreditCard,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { useTheme, type Theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { useHaptics } from "@/hooks/use-haptics";
import { useMySubscription } from "@/hooks";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/profile" as any)({
    component: ProfilePage,
});

const THEME_OPTIONS: {
    value: Theme;
    labelKey: string;
    descKey: string;
    icon: React.ElementType;
    preview: "light" | "dark" | "split";
}[] = [
    { value: "light",  labelKey: "profile.theme.light",  descKey: "profile.theme.lightDesc",        icon: Sun,     preview: "light" },
    { value: "dark",   labelKey: "profile.theme.dark",   descKey: "profile.theme.darkDesc",  icon: Moon,    preview: "dark" },
    { value: "system", labelKey: "profile.theme.system", descKey: "profile.theme.systemDesc",        icon: Monitor, preview: "split" },
];

const LOCALE_OPTIONS: { value: string; label: string; native: string }[] = [
    { value: "uz", label: "Uzbek",   native: "O'zbek" },
    { value: "ru", label: "Russian", native: "Русский" },
];

function SectionLabel({ label }: { label: string }) {
    return (
        <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-1.5">
            {label}
        </p>
    );
}

function PhonePreview({ mode }: { mode: "light" | "dark" | "split" }) {
    const isDark = mode === "dark";
    const isSplit = mode === "split";
    const bg       = isDark ? "#111113"              : "#FFF7F0";
    const card     = isDark ? "#1A1A1E"              : "rgba(255,255,255,0.85)";
    const border   = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
    const textP    = isDark ? "#F2F2F4"              : "#1C1917";
    const textT    = isDark ? "#5A5A68"              : "#A8A29E";
    const navBg    = isDark ? "#121216"              : "rgba(255,255,255,0.80)";
    const iconBg   = isDark ? "rgba(249,115,22,0.12)" : "#FFF7ED";

    return (
        <div className="relative overflow-hidden rounded-xl mx-auto shrink-0"
             style={{ width: 56, height: 96, border: `1.5px solid ${border}` }}>
            {isSplit ? (
                <>
                    <div style={{ position: "absolute", inset: 0, background: "#FFF7F0", clipPath: "inset(0 50% 0 0)" }} />
                    <div style={{ position: "absolute", inset: 0, background: "#111113", clipPath: "inset(0 0 0 50%)" }} />
                    <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, background: "rgba(249,115,22,0.5)" }} />
                    <div style={{ position: "absolute", top: 0, inset: "0 0 auto 0", height: 14, display: "flex", alignItems: "center", paddingLeft: 4, gap: 3, zIndex: 2 }}>
                        <div style={{ width: 7, height: 7, borderRadius: 2, background: "#F97316" }} />
                    </div>
                </>
            ) : (
                <>
                    <div style={{ position: "absolute", inset: 0, background: bg }} />
                    <div style={{ position: "absolute", top: 0, inset: "0 0 auto 0", height: 14, display: "flex", alignItems: "center", paddingLeft: 4, gap: 3, background: card, borderBottom: `1px solid ${border}` }}>
                        <div style={{ width: 7, height: 7, borderRadius: 2, background: "#F97316" }} />
                        <div style={{ width: 16, height: 3, borderRadius: 2, background: textT }} />
                    </div>
                    <div style={{ position: "absolute", top: 16, left: 4, right: 4 }}>
                        <div style={{ height: 3, width: 30, borderRadius: 2, background: textP, marginBottom: 2 }} />
                        <div style={{ height: 2, width: 22, borderRadius: 2, background: textT, marginBottom: 4 }} />
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, marginBottom: 3 }}>
                            {[iconBg, iconBg].map((ibg, i) => (
                                <div key={i} style={{ background: card, border: `1px solid ${border}`, borderRadius: 4, padding: 3 }}>
                                    <div style={{ width: 6, height: 6, borderRadius: 2, background: ibg, marginBottom: 2 }} />
                                    <div style={{ height: 4, width: 10, borderRadius: 2, background: textP }} />
                                </div>
                            ))}
                        </div>
                        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 5, padding: 3 }}>
                            {[0,1].map(i => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 2, marginBottom: i < 1 ? 2 : 0, padding: "2px 3px", borderRadius: 3 }}>
                                    <div style={{ width: 4, height: 4, borderRadius: 1, background: "#F97316", opacity: 0.7 }} />
                                    <div style={{ height: 2, flex: 1, borderRadius: 2, background: textT }} />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ position: "absolute", bottom: 0, inset: "auto 0 0 0", height: 13, display: "flex", justifyContent: "space-around", alignItems: "center", background: navBg, borderTop: `1px solid ${border}` }}>
                        {["#F97316", textT, textT].map((color, i) => (
                            <div key={i} style={{ width: 7, height: 7, borderRadius: 2, background: color, opacity: i === 0 ? 0.2 : 0.15, border: `1.5px solid ${color}` }} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

function ThemeSection({ theme, onSelect }: { theme: Theme; onSelect: (v: Theme) => void }) {
    const { t } = useTranslation();
    return (
        <>
            {/* Mobile: compact segmented row */}
            <div className="flex gap-2 lg:hidden">
                {THEME_OPTIONS.map((opt) => {
                    const active = theme === opt.value;
                    return (
                        <button key={opt.value} onClick={() => onSelect(opt.value)}
                                className={cn(
                                    "flex-1 flex flex-col items-center gap-1.5 py-3 rounded-2xl border-2 transition-all active:scale-[0.97]",
                                    active
                                        ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10"
                                        : "border-transparent bg-black/[0.03] dark:bg-white/[0.04]",
                                )}
                        >
                            <opt.icon className={cn("w-4 h-4", active ? "text-primary-500" : "text-text-tertiary")} />
                            <span className={cn("text-[11px] font-semibold", active ? "text-primary-700 dark:text-primary-400" : "text-text-secondary")}>
                {t(opt.labelKey)}
              </span>
                            {active && <div className="w-1 h-1 rounded-full bg-primary-500" />}
                        </button>
                    );
                })}
            </div>

            {/* Desktop: tile grid */}
            <div className="hidden lg:grid lg:grid-cols-3 lg:gap-4">
                {THEME_OPTIONS.map((opt) => {
                    const active = theme === opt.value;
                    return (
                        <button key={opt.value} onClick={() => onSelect(opt.value)}
                                className={cn(
                                    "relative w-full text-left rounded-3xl border-2 transition-all duration-200 active:scale-[0.98]",
                                    active
                                        ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10 shadow-lg shadow-primary-200/20 dark:shadow-primary-900/20"
                                        : "border-transparent bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.05] hover:border-black/[0.06]",
                                )}
                        >
                            {active && (
                                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                                    <Check className="w-3 h-3 text-white" />
                                </div>
                            )}
                            <div className="flex flex-col items-center gap-3 p-5">
                                <PhonePreview mode={opt.preview} />
                                <div className="text-center">
                                    <div className="flex items-center justify-center gap-1.5 mb-0.5">
                                        <opt.icon className={cn("w-4 h-4", active ? "text-primary-500" : "text-text-tertiary")} />
                                        <span className={cn("text-sm font-bold", active ? "text-primary-700 dark:text-primary-400" : "text-text-primary")}>
                      {t(opt.labelKey)}
                    </span>
                                    </div>
                                    <p className="text-xs text-text-secondary">{t(opt.descKey)}</p>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </>
    );
}

function LocaleSection({ locale, loading, onSelect }: { locale: string; loading: boolean; onSelect: (v: string) => void }) {
    return (
        <Card padding="none">
            <div className="px-2 py-1.5 space-y-0.5">
                {LOCALE_OPTIONS.map((opt) => {
                    const active = locale === opt.value;
                    return (
                        <button key={opt.value} onClick={() => onSelect(opt.value)}
                                disabled={loading}
                                className={cn(
                                    "flex items-center justify-between w-full px-3 py-2.5 rounded-2xl transition-all active:scale-[0.98]",
                                    active ? "bg-primary-50 dark:bg-primary-500/15" : "hover:bg-black/[0.025] dark:hover:bg-white/[0.04]",
                                    loading && "opacity-60",
                                )}
                        >
                            <div className="flex items-center gap-3">
                                <div className={cn("w-7 h-7 rounded-xl flex items-center justify-center",
                                    active ? "bg-primary-500 text-white" : "bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary",
                                )}>
                                    <Globe className="w-3.5 h-3.5" />
                                </div>
                                <div className="text-left">
                                    <p className={cn("text-sm font-medium leading-tight", active ? "text-primary-700 dark:text-primary-400" : "text-text-primary")}>
                                        {opt.native}
                                    </p>
                                    <p className="text-[11px] text-text-tertiary leading-tight">{opt.label}</p>
                                </div>
                            </div>
                            {active && <Check className="w-4 h-4 text-primary-500" />}
                        </button>
                    );
                })}
            </div>
        </Card>
    );
}

function ProfilePage() {
    const { t} = useTranslation();
    const { user, logout, updateLocale } = useAuth();
    const { theme, setTheme } = useTheme();
    const { impact, selection } = useHaptics();
    const { data: sub, isLoading: subLoading } = useMySubscription();
    const navigate = useNavigate();
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [localeLoading, setLocaleLoading] = useState(false);

    const handleTheme  = (v: Theme) => { selection(); setTheme(v); };
    const handleLocale = async (v: string) => {
        if (v === user?.locale || localeLoading) return;
        selection();
        setLocaleLoading(true);
        try { await updateLocale(v as "uz" | "ru"); }
        finally { setLocaleLoading(false); }
    };
    const handleLogout = () => { impact("medium"); logout(); navigate({ to: "/login" }); };

    const initials  = user?.username?.slice(0, 2).toUpperCase() ?? "?";
    const roleLabel = user?.role === "SUPER_ADMIN" ? t("profile.superAdmin") : t("profile.owner");
    const locale    = user?.locale ?? "uz";
    const planName  = sub?.plan ? sub.plan.charAt(0) + sub.plan.slice(1).toLowerCase() : t("common.noPlan");

    return (
        <div className="animate-in" style={{ animationDelay: "30ms" }}>
            {/* Desktop: two-column */}
            <div className="hidden lg:flex lg:gap-10 lg:items-start">

                {/* Left sticky identity panel */}
                <div className="w-52 shrink-0 sticky top-8">
                    <div className="glass-card rounded-3xl p-6 text-center">
                        <div className="w-16 h-16 rounded-2xl bg-primary-500 flex items-center justify-center text-white text-xl font-bold mx-auto mb-4 shadow-md shadow-primary-500/20">
                            {initials}
                        </div>
                        <p className="text-sm font-bold text-text-primary font-display">{user?.username ?? "Admin"}</p>
                        <p className="text-[11px] text-text-tertiary mt-0.5 mb-4">{roleLabel}</p>

                        {/* Plan badge */}
                        {!subLoading && (
                            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-50 dark:bg-primary-500/15 mb-4">
                                <Crown className="w-3 h-3 text-primary-500" />
                                <span className="text-xs font-semibold text-primary-600 dark:text-primary-400">{planName} {t("profile.planSuffix")}</span>
                            </div>
                        )}

                        <div className="h-px bg-border-subtle mb-4" />

                        <button onClick={() => setLogoutOpen(true)}
                                className="flex items-center justify-center gap-2 w-full py-2 rounded-xl text-sm text-danger hover:bg-danger-light dark:hover:bg-danger/10 transition-colors"
                        >
                            <LogOut className="w-3.5 h-3.5" />
                            {t("profile.signOut")}
                        </button>
                    </div>
                </div>

                {/* Right: settings */}
                <div className="flex-1 min-w-0 space-y-8 pb-8">
                    <div>
                        <SectionLabel label={t("profile.account")} />
                        <AccountNavCard />
                    </div>
                    <div>
                        <SectionLabel label={t("profile.appearance")} />
                        <ThemeSection theme={theme} onSelect={handleTheme} />
                    </div>
                    <div>
                        <SectionLabel label={t("profile.language")} />
                        <LocaleSection locale={locale} loading={localeLoading} onSelect={handleLocale} />
                    </div>
                    <div>
                        <SectionLabel label={t("profile.billing")} />
                        <BillingNavCard planName={planName} subLoading={subLoading} />
                    </div>
                </div>
            </div>

            {/* Mobile: stacked */}
            <div className="space-y-4 lg:hidden">
                <div>
                    <SectionLabel label={t("profile.billing")} />
                    <BillingNavCard planName={planName} subLoading={subLoading} />
                </div>
                <div>
                    <SectionLabel label={t("profile.account")} />
                    <Card padding="none">
                        <div className="px-2 py-1.5 space-y-0.5">
                            <Link to={"/account" as any}
                                  className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl hover:bg-black/[0.025] dark:hover:bg-white/[0.04] active:scale-[0.98] transition-all"
                            >
                                <div className="w-8 h-8 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                                    <CreditCard className="w-4 h-4 text-text-secondary" />
                                </div>
                                <p className="text-sm font-medium text-text-primary flex-1 text-left">{t("account.title")}</p>
                                <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />
                            </Link>
                        </div>
                    </Card>
                </div>
                <div>
                    <SectionLabel label={t("profile.appearance")} />
                    <ThemeSection theme={theme} onSelect={handleTheme} />
                </div>
                <div>
                    <SectionLabel label={t("profile.language")} />
                    <LocaleSection locale={locale} loading={localeLoading} onSelect={handleLocale} />
                </div>
                <button
                    onClick={() => setLogoutOpen(true)}
                    className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-danger/10 dark:bg-danger/15 text-danger text-sm font-semibold active:scale-[0.98] transition-all hover:bg-danger/15 dark:hover:bg-danger/20"
                >
                    <LogOut className="w-4 h-4" />
                    {t("profile.signOut")}
                </button>
                <p className="text-center text-[11px] text-text-tertiary pt-2 pb-2">{t("profile.version")}</p>
            </div>

            <Dialog open={logoutOpen} onClose={() => setLogoutOpen(false)}>
                <DialogHeader onClose={() => setLogoutOpen(false)}>
                    <DialogTitle>{t("profile.signOut")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-text-secondary">{t("profile.signOutConfirm")}</p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setLogoutOpen(false)}>{t("common.cancel")}</Button>
                    <Button variant="danger" onClick={handleLogout}>{t("profile.signOut")}</Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}

function AccountNavCard() {
    const { t } = useTranslation();
    return (
        <Card padding="none">
            <div className="px-2 py-1.5">
                <Link to={"/account" as any}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl hover:bg-black/[0.025] dark:hover:bg-white/[0.04] active:scale-[0.98] transition-all"
                >
                    <div className="w-8 h-8 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                        <CreditCard className="w-4 h-4 text-text-secondary" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary leading-tight">{t("account.title")}</p>
                        <p className="text-[11px] text-text-tertiary">{t("account.profileDesc")}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />
                </Link>
            </div>
        </Card>
    );
}

function BillingNavCard({ planName, subLoading }: { planName: string; subLoading: boolean }) {
    const { t } = useTranslation();
    return (
        <Card padding="none">
            <div className="px-2 py-1.5 space-y-0.5">
                {/* Current plan summary row */}
                <div className="flex items-center gap-3 px-4 py-3">
                    <div className="w-8 h-8 rounded-xl bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
                        <Crown className="w-4 h-4 text-primary-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary leading-tight">{t("profile.currentPlan")}</p>
                        {subLoading
                            ? <div className="h-3 w-16 rounded-md bg-black/[0.06] dark:bg-white/[0.08] animate-pulse mt-1" />
                            : <p className="text-[11px] text-text-tertiary">{planName} {t("profile.planSuffix")} · {t("profile.active")}</p>
                        }
                    </div>
                </div>

                {/* Nav to Plans page */}
                <Link to={"/plans" as any}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl hover:bg-black/[0.025] dark:hover:bg-white/[0.04] active:scale-[0.98] transition-all"
                >
                    <div className="w-8 h-8 rounded-xl bg-warning-light dark:bg-warning/15 flex items-center justify-center shrink-0">
                        <Crown className="w-4 h-4 text-warning" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary leading-tight">{t("profile.viewPlans")}</p>
                        <p className="text-[11px] text-text-tertiary">{t("plans.subtitle")}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />
                </Link>

                {/* Nav to billing history */}
                <Link to={"/subscription-history" as any}
                      className="flex items-center gap-3 w-full px-4 py-3 rounded-2xl hover:bg-black/[0.025] dark:hover:bg-white/[0.04] active:scale-[0.98] transition-all"
                >
                    <div className="w-8 h-8 rounded-xl bg-info-light dark:bg-info/15 flex items-center justify-center shrink-0">
                        <CreditCard className="w-4 h-4 text-info" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text-primary leading-tight">{t("profile.billingHistory")}</p>
                        <p className="text-[11px] text-text-tertiary">{t("profile.planHistoryDesc")}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />
                </Link>
            </div>
        </Card>
    );
}