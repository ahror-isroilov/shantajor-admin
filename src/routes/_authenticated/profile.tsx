import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
    Sun, Moon, Monitor, Check, LogOut, ChevronRight,
    CreditCard, Crown, Clock, ArrowLeft, Globe,
    Zap, Users2, Bot,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { useTheme, type Theme } from "@/lib/theme";
import { useAuth } from "@/lib/auth";
import { useHaptics } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/profile" as any)({
    component: ProfilePage,
});

const THEME_OPTIONS: { value: Theme; label: string; icon: React.ElementType }[] = [
    { value: "light",  label: "Light",  icon: Sun },
    { value: "dark",   label: "Dark",   icon: Moon },
    { value: "system", label: "System", icon: Monitor },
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

function Row({ icon: Icon, iconBg, iconColor, label, sublabel, right, onClick, danger }: {
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
    label: string;
    sublabel?: string;
    right?: React.ReactNode;
    onClick?: () => void;
    danger?: boolean;
}) {
    return (
        <button
            onClick={onClick}
            disabled={!onClick}
            className={cn(
                "flex items-center gap-3 w-full px-4 py-3 rounded-2xl transition-all text-left",
                onClick
                    ? cn("active:scale-[0.98]", danger
                        ? "hover:bg-danger-light dark:hover:bg-danger/10"
                        : "hover:bg-black/[0.025] dark:hover:bg-white/[0.04]")
                    : "cursor-default",
            )}
        >
            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center shrink-0", iconBg, iconColor)}>
                <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium leading-tight", danger ? "text-danger" : "text-text-primary")}>{label}</p>
                {sublabel && <p className="text-[11px] text-text-tertiary mt-0.5">{sublabel}</p>}
            </div>
            {right ?? (onClick && !danger && <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />)}
        </button>
    );
}

function ProfilePage() {
    const { user, logout } = useAuth();
    const { theme, setTheme } = useTheme();
    const { impact, selection } = useHaptics();
    const navigate = useNavigate();
    const [locale, setLocale] = useState("uz");
    const [logoutOpen, setLogoutOpen] = useState(false);

    const handleBack   = () => { impact("light"); navigate({ to: "/" }); };
    const handleTheme  = (v: Theme) => { selection(); setTheme(v); };
    const handleLocale = (v: string) => { selection(); setLocale(v); };
    const handleLogout = () => { impact("medium"); logout(); navigate({ to: "/login" }); };

    const initials  = user?.username?.slice(0, 2).toUpperCase() ?? "?";
    const roleLabel = user?.role === "SUPER_ADMIN" ? "Super Admin" : "Business Owner";

    return (
        <>
            {/* Compact header */}
            <div className="flex items-center gap-3 mb-5">
                <button
                    onClick={handleBack}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                    <div className="w-9 h-9 rounded-[14px] bg-primary-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {initials}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-text-primary leading-tight truncate">{user?.username ?? "Admin"}</p>
                        <p className="text-[11px] text-text-tertiary leading-tight">{roleLabel}</p>
                    </div>
                </div>
            </div>

            <div className="space-y-4">

                {/* Appearance */}
                <div>
                    <SectionLabel label="Appearance" />
                    <Card padding="none">
                        <div className="px-2 py-1.5 space-y-0.5">
                            {THEME_OPTIONS.map((opt) => {
                                const active = theme === opt.value;
                                return (
                                    <button key={opt.value} onClick={() => handleTheme(opt.value)}
                                            className={cn(
                                                "flex items-center justify-between w-full px-3 py-2.5 rounded-2xl transition-all active:scale-[0.98]",
                                                active ? "bg-primary-50 dark:bg-primary-500/15" : "hover:bg-black/[0.025] dark:hover:bg-white/[0.04]",
                                            )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={cn("w-7 h-7 rounded-xl flex items-center justify-center",
                                                active ? "bg-primary-500 text-white" : "bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary",
                                            )}>
                                                <opt.icon className="w-3.5 h-3.5" />
                                            </div>
                                            <span className={cn("text-sm font-medium", active ? "text-primary-700 dark:text-primary-400" : "text-text-primary")}>
                        {opt.label}
                      </span>
                                        </div>
                                        {active && <Check className="w-4 h-4 text-primary-500" />}
                                    </button>
                                );
                            })}
                        </div>
                    </Card>
                </div>

                {/* Language */}
                <div>
                    <SectionLabel label="Language" />
                    <Card padding="none">
                        <div className="px-2 py-1.5 space-y-0.5">
                            {LOCALE_OPTIONS.map((opt) => {
                                const active = locale === opt.value;
                                return (
                                    <button key={opt.value} onClick={() => handleLocale(opt.value)}
                                            className={cn(
                                                "flex items-center justify-between w-full px-3 py-2.5 rounded-2xl transition-all active:scale-[0.98]",
                                                active ? "bg-primary-50 dark:bg-primary-500/15" : "hover:bg-black/[0.025] dark:hover:bg-white/[0.04]",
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
                </div>

                {/* Subscription */}
                <div>
                    <SectionLabel label="Subscription" />
                    <div className="rounded-3xl overflow-hidden glass-card p-0">
                        {/* Plan banner */}
                        <div className="relative overflow-hidden px-5 py-4">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/15 via-primary-400/8 to-transparent dark:from-primary-500/25 dark:via-primary-400/10 dark:to-transparent" />
                            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-primary-400/10 dark:bg-primary-400/15" />
                            <div className="relative flex items-start justify-between">
                                <div>
                                    <div className="flex items-center gap-2 mb-1">
                                        <Crown className="w-4 h-4 text-primary-500" />
                                        <span className="text-base font-bold text-text-primary">Free Plan</span>
                                        <span className="text-[10px] font-bold text-success bg-success-light dark:bg-success/15 px-2 py-0.5 rounded-full">Active</span>
                                    </div>
                                    <p className="text-xs text-text-tertiary">Basic access · no expiry</p>
                                </div>
                            </div>

                            {/* Usage meters */}
                            <div className="relative mt-4 grid grid-cols-3 gap-3">
                                {([
                                    { label: "Bots",    used: 1, max: 1,  icon: Bot,    color: "bg-primary-500" },
                                    { label: "Groups",  used: 1, max: 1,  icon: Users2, color: "bg-info" },
                                    { label: "History", used: 7, max: 30, icon: Zap,    color: "bg-warning", unit: "d" },
                                ]).map(({ label, used, max, color, unit }) => (
                                    <div key={label} className="bg-black/[0.03] dark:bg-white/[0.05] rounded-2xl px-3 py-2.5">
                                        <p className="text-[10px] text-text-tertiary mb-1">{label}</p>
                                        <p className="text-sm font-bold text-text-primary tabular-nums">
                                            {used}<span className="text-text-tertiary font-normal">/{max}{unit ?? ""}</span>
                                        </p>
                                        <div className="h-1 mt-2 rounded-full bg-black/[0.06] dark:bg-white/[0.10] overflow-hidden">
                                            <div className={cn("h-full rounded-full", color)}
                                                 style={{ width: `${Math.min((used / max) * 100, 100)}%` }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Upgrade row */}
                        <div className="border-t border-border-subtle px-2 py-1.5">
                            <Row
                                icon={Crown}
                                iconBg="bg-warning-light dark:bg-warning/15"
                                iconColor="text-warning"
                                label="Upgrade to Pro"
                                sublabel="More bots, groups & analytics"
                                right={<span className="text-[10px] font-bold text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-0.5 rounded-full">Soon</span>}
                            />
                        </div>
                    </div>
                </div>

                {/* Billing */}
                <div>
                    <SectionLabel label="Billing" />
                    <div className="rounded-3xl overflow-hidden glass-card p-0">
                        {/* Empty state illustration */}
                        <div className="px-5 pt-5 pb-4 flex flex-col items-center text-center">
                            <div className="w-12 h-12 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center mb-3">
                                <CreditCard className="w-5 h-5 text-text-tertiary" />
                            </div>
                            <p className="text-sm font-semibold text-text-primary mb-0.5">No payments yet</p>
                            <p className="text-xs text-text-tertiary">Your billing history will appear here once you subscribe</p>
                        </div>

                        <div className="border-t border-dashed border-border-subtle mx-5" />

                        <div className="px-2 py-1.5 space-y-0.5">
                            <Row
                                icon={CreditCard}
                                iconBg="bg-info-light dark:bg-info/15"
                                iconColor="text-info"
                                label="Payment Methods"
                                sublabel="Add a card or wallet"
                                right={<span className="text-[10px] font-bold text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-0.5 rounded-full">Soon</span>}
                            />
                            <Row
                                icon={Clock}
                                iconBg="bg-black/[0.04] dark:bg-white/[0.06]"
                                iconColor="text-text-secondary"
                                label="Transaction History"
                                sublabel="All past payments"
                                right={<span className="text-[10px] font-bold text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-0.5 rounded-full">Soon</span>}
                            />
                        </div>
                    </div>
                </div>

                {/* Account */}
                <div>
                    <SectionLabel label="Account" />
                    <Card padding="none">
                        <div className="px-2 py-1.5">
                            <Row
                                icon={LogOut}
                                iconBg="bg-danger-light dark:bg-danger/15"
                                iconColor="text-danger"
                                label="Sign out"
                                danger
                                onClick={() => setLogoutOpen(true)}
                            />
                        </div>
                    </Card>
                </div>

                <p className="text-center text-[11px] text-text-tertiary pt-2 pb-2">Shantajor v1.0</p>
            </div>

            <Dialog open={logoutOpen} onClose={() => setLogoutOpen(false)}>
                <DialogHeader onClose={() => setLogoutOpen(false)}>
                    <DialogTitle>Sign out</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-text-secondary">Are you sure you want to sign out?</p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setLogoutOpen(false)}>Cancel</Button>
                    <Button variant="danger" onClick={handleLogout}>Sign out</Button>
                </DialogFooter>
            </Dialog>
        </>
    );
}