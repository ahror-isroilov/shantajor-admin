import { useState } from "react";
import { AltArrowRight, Card2, CheckCircle, Cloud, CrownStar, Global, Logout2, Smartphone, Sun2 } from "@solar-icons/react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SectionHeader } from "@/components/ui/section-header";
import { SegmentedControl, type SegmentedOption } from "@/components/ui/segmented-control";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { useTheme, type Theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { useHaptics } from "@/hooks/use-haptics";
import { useMySubscription, useTabTransition } from "@/hooks";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/profile")({
    component: ProfilePage,
});

const THEME_OPTIONS: {
    value: Theme;
    labelKey: string;
    descKey: string;
    icon: React.ElementType;
    preview: "light" | "dark" | "split";
}[] = [
    { value: "light",  labelKey: "profile.theme.light",  descKey: "profile.theme.lightDesc",  icon: Sun2,       preview: "light" },
    { value: "dark",   labelKey: "profile.theme.dark",   descKey: "profile.theme.darkDesc",   icon: Cloud,      preview: "dark"  },
    { value: "system", labelKey: "profile.theme.system", descKey: "profile.theme.systemDesc", icon: Smartphone, preview: "split" },
];

const LOCALE_OPTIONS: { value: string; label: string; native: string }[] = [
    { value: "uz", label: "Uzbek",   native: "O'zbek" },
    { value: "ru", label: "Russian", native: "Русский" },
];

/** Indigo accent used in the static phone-preview tiles (matches --accent-500). */
const PREVIEW_ACCENT = "#6366F1";

function PhonePreview({ mode }: { mode: "light" | "dark" | "split" }) {
    const isDark = mode === "dark";
    const isSplit = mode === "split";
    const bg     = isDark ? "#0B0C10"               : "#FFFFFF";
    const card   = isDark ? "#15171C"               : "#FFFFFF";
    const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
    const textP  = isDark ? "#F4F5F7"               : "#16181D";
    const textT  = isDark ? "#6B7280"               : "#9097A1";
    const navBg  = isDark ? "#121319"               : "rgba(255,255,255,0.92)";
    const iconBg = isDark ? "rgba(99,102,241,0.16)"  : "rgba(79,70,229,0.10)";

    return (
        <div className="relative overflow-hidden rounded-xl mx-auto shrink-0"
             style={{ width: 56, height: 96, border: `1.5px solid ${border}` }}>
            {isSplit ? (
                <>
                    <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", clipPath: "inset(0 50% 0 0)" }} />
                    <div style={{ position: "absolute", inset: 0, background: "#0B0C10", clipPath: "inset(0 0 0 50%)" }} />
                    <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, background: "rgba(99,102,241,0.5)" }} />
                    <div style={{ position: "absolute", top: 0, inset: "0 0 auto 0", height: 14, display: "flex", alignItems: "center", paddingLeft: 4, gap: 3, zIndex: 2 }}>
                        <div style={{ width: 7, height: 7, borderRadius: 2, background: PREVIEW_ACCENT }} />
                    </div>
                </>
            ) : (
                <>
                    <div style={{ position: "absolute", inset: 0, background: bg }} />
                    <div style={{ position: "absolute", top: 0, inset: "0 0 auto 0", height: 14, display: "flex", alignItems: "center", paddingLeft: 4, gap: 3, background: card, borderBottom: `1px solid ${border}` }}>
                        <div style={{ width: 7, height: 7, borderRadius: 2, background: PREVIEW_ACCENT }} />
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
                                    <div style={{ width: 4, height: 4, borderRadius: 1, background: PREVIEW_ACCENT, opacity: 0.7 }} />
                                    <div style={{ height: 2, flex: 1, borderRadius: 2, background: textT }} />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div style={{ position: "absolute", bottom: 0, inset: "auto 0 0 0", height: 13, display: "flex", justifyContent: "space-around", alignItems: "center", background: navBg, borderTop: `1px solid ${border}` }}>
                        {[PREVIEW_ACCENT, textT, textT].map((color, i) => (
                            <div key={i} style={{ width: 7, height: 7, borderRadius: 2, background: color, opacity: i === 0 ? 0.25 : 0.15, border: `1.5px solid ${color}` }} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

function ThemeSection({ theme, onSelect }: { theme: Theme; onSelect: (v: Theme) => void }) {
    const { t } = useTranslation();

    // Mobile: the unified segmented control (§5) — same pattern as the sub-tabs.
    const segOptions: SegmentedOption<Theme>[] = THEME_OPTIONS.map((opt) => ({
        value: opt.value,
        label: t(opt.labelKey),
        icon: (active) => (
            <opt.icon size={16} weight={active ? "BoldDuotone" : "LineDuotone"} />
        ),
    }));

    return (
        <>
            {/* Mobile: compact segmented row — change applies immediately + haptic */}
            <div className="lg:hidden">
                <SegmentedControl value={theme} onChange={onSelect} options={segOptions} disableHaptics />
            </div>

            {/* Desktop: preview tile grid (selected = accent border + accent-tint) */}
            <div className="hidden lg:grid lg:grid-cols-3 lg:gap-4">
                {THEME_OPTIONS.map((opt) => {
                    const active = theme === opt.value;
                    return (
                        <button key={opt.value} onClick={() => onSelect(opt.value)}
                                className={cn(
                                    "relative w-full text-left rounded-zk-xl border-2 transition-all duration-200 active:scale-[0.98] zk-focus-ring",
                                    active
                                        ? "border-zk-accent bg-zk-accent-tint"
                                        : "border-transparent bg-black/[0.03] dark:bg-white/[0.04] hover:border-zk-border-strong",
                                )}
                        >
                            {active && (
                                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-zk-accent flex items-center justify-center">
                                    <CheckCircle size={12} className="text-zk-on-accent" />
                                </div>
                            )}
                            <div className="flex flex-col items-center gap-3 p-5">
                                <PhonePreview mode={opt.preview} />
                                <div className="text-center">
                                    <div className="flex items-center justify-center gap-1.5 mb-0.5">
                                        <opt.icon size={16} weight={active ? "BoldDuotone" : "LineDuotone"} className={cn(active ? "text-zk-accent" : "text-zk-tertiary")} />
                                        <span className={cn("text-zk-body-md", active ? "text-zk-accent" : "text-zk")}>
                                            {t(opt.labelKey)}
                                        </span>
                                    </div>
                                    <p className="text-zk-caption text-zk-secondary">{t(opt.descKey)}</p>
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
            <div className="p-1.5 space-y-0.5">
                {LOCALE_OPTIONS.map((opt) => {
                    const active = locale === opt.value;
                    return (
                        <button key={opt.value} onClick={() => onSelect(opt.value)}
                                disabled={loading}
                                className={cn(
                                    "flex items-center justify-between w-full px-3 py-3 rounded-zk-md transition-all active:scale-[0.98] zk-focus-ring",
                                    active ? "bg-zk-accent-tint" : "hover:bg-black/[0.025] dark:hover:bg-white/[0.04]",
                                    loading && "opacity-60",
                                )}
                        >
                            <div className="flex items-center gap-3">
                                <div className={cn("w-8 h-8 rounded-zk-sm flex items-center justify-center shrink-0",
                                    active ? "bg-zk-accent text-zk-on-accent" : "bg-black/[0.04] dark:bg-white/[0.06] text-zk-secondary",
                                )}>
                                    <Global size={15} />
                                </div>
                                <div className="text-left">
                                    <p className={cn("text-zk-body-md leading-tight", active ? "text-zk-accent" : "text-zk")}>
                                        {opt.native}
                                    </p>
                                    <p className="text-zk-caption text-zk-tertiary leading-tight">{opt.label}</p>
                                </div>
                            </div>
                            {active && <CheckCircle size={18} className="text-zk-accent" />}
                        </button>
                    );
                })}
            </div>
        </Card>
    );
}

function ProfilePage() {
    const { t } = useTranslation();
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

    const enterClass = useTabTransition(3);

    return (
        <div className={cn(enterClass, "pb-24 lg:pb-8")}>
            {/* Desktop: two-column */}
            <div className="hidden lg:flex lg:gap-10 lg:items-start">

                {/* Left sticky identity panel */}
                <div className="w-52 shrink-0 sticky top-8">
                    <Card className="text-center" padding="lg">
                        <div className="w-16 h-16 rounded-zk-lg bg-zk-accent flex items-center justify-center text-zk-on-accent text-xl font-bold mx-auto mb-4">
                            {initials}
                        </div>
                        <p className="text-zk-body-md text-zk font-display">{user?.username ?? "Admin"}</p>
                        <p className="text-zk-caption text-zk-tertiary mt-0.5 mb-4">{roleLabel}</p>

                        {/* Plan badge — standard badge pattern */}
                        {!subLoading && (
                            <div className="flex justify-center mb-4">
                                <Badge variant="primary">
                                    <CrownStar size={12} className="text-zk-accent" />
                                    {planName} {t("profile.planSuffix")}
                                </Badge>
                            </div>
                        )}

                        <div className="h-px bg-zk-border mb-4" />

                        {/* Logout is NOT destructive — neutral/ghost action (§10.3) */}
                        <Button variant="ghost" size="sm" className="w-full" onClick={() => setLogoutOpen(true)}>
                            <Logout2 size={14} />
                            {t("profile.signOut")}
                        </Button>
                    </Card>
                </div>

                {/* Right: settings */}
                <div className="flex-1 min-w-0 space-y-8">
                    <div>
                        <SectionHeader title={t("profile.account")} />
                        <AccountNavCard />
                    </div>
                    <div>
                        <SectionHeader title={t("profile.appearance")} />
                        <ThemeSection theme={theme} onSelect={handleTheme} />
                    </div>
                    <div>
                        <SectionHeader title={t("profile.language")} />
                        <LocaleSection locale={locale} loading={localeLoading} onSelect={handleLocale} />
                    </div>
                    <p className="text-zk-caption text-zk-tertiary">{t("profile.version")}</p>
                </div>
            </div>

            {/* Mobile: stacked */}
            <div className="space-y-6 lg:hidden">
                {/* Account settings — top */}
                <div>
                    <SectionHeader title={t("profile.account")} />
                    <AccountNavCard />
                </div>

                <div>
                    <SectionHeader title={t("profile.appearance")} />
                    <ThemeSection theme={theme} onSelect={handleTheme} />
                </div>
                <div>
                    <SectionHeader title={t("profile.language")} />
                    <LocaleSection locale={locale} loading={localeLoading} onSelect={handleLocale} />
                </div>

                {/* Logout — neutral, never the danger weight reserved for delete (§10.3) */}
                <Button variant="ghost" className="w-full" onClick={() => setLogoutOpen(true)}>
                    <Logout2 size={16} />
                    {t("profile.signOut")}
                </Button>

                <p className="text-center text-zk-caption text-zk-tertiary pt-1">{t("profile.version")}</p>
            </div>

            {/* Logout confirm — a simple confirm, but never styled like account deletion */}
            <Dialog open={logoutOpen} onClose={() => setLogoutOpen(false)}>
                <DialogHeader onClose={() => setLogoutOpen(false)}>
                    <DialogTitle>{t("profile.signOut")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-zk-secondary">{t("profile.signOutConfirm")}</p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setLogoutOpen(false)}>{t("common.cancel")}</Button>
                    <Button variant="secondary" onClick={handleLogout}>{t("profile.signOut")}</Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}

function AccountNavCard() {
    const { t } = useTranslation();
    return (
        <Card padding="none">
            <div className="p-1.5">
                <Link to={"/account" as any}
                      onClick={() => sessionStorage.setItem("nav_dir", "forward")}
                      className="flex items-center gap-3 w-full px-4 py-3.5 rounded-zk-md hover:bg-black/[0.025] dark:hover:bg-white/[0.04] active:scale-[0.98] transition-all"
                >
                    <div className="w-9 h-9 rounded-zk-sm bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                        <Card2 size={16} className="text-zk-secondary" />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-zk-body-md text-zk leading-tight">{t("account.title")}</p>
                        <p className="text-zk-caption text-zk-tertiary mt-0.5">{t("account.profileDesc")}</p>
                    </div>
                    <AltArrowRight size={16} className="text-zk-tertiary" />
                </Link>
            </div>
        </Card>
    );
}
