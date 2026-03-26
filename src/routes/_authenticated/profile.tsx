import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
    Sun, Moon, Monitor, Check, LogOut, ChevronRight,
    CreditCard, Crown, Clock,
} from "lucide-react";
import { Card } from "@/components/ui/card.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog.tsx";
import { useTheme, type Theme } from "@/lib/theme.tsx";
import { useAuth } from "@/lib/auth.tsx";
import { useHaptics } from "@/hooks/use-haptics.ts";
import { cn } from "@/lib/utils.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/profile" as any)({
    component: ProfilePage,
});

const THEME_OPTIONS: { value: Theme; label: string; icon: React.ElementType }[] = [
    { value: "light",  label: "Light",  icon: Sun },
    { value: "dark",   label: "Dark",   icon: Moon },
    { value: "system", label: "System", icon: Monitor },
];

function ThemeRow({ value, label, icon: Icon, current, onSelect }: {
    value: Theme;
    label: string;
    icon: React.ElementType;
    current: Theme;
    onSelect: (v: Theme) => void;
}) {
    const active = current === value;
    return (
        <button
            onClick={() => onSelect(value)}
            className={cn(
                "flex items-center justify-between w-full px-4 py-3.5 rounded-2xl transition-all active:scale-[0.98]",
                active
                    ? "bg-primary-50 dark:bg-primary-500/15"
                    : "hover:bg-black/[0.025] dark:hover:bg-white/[0.04]",
            )}
        >
            <div className="flex items-center gap-3">
                <div className={cn(
                    "w-8 h-8 rounded-xl flex items-center justify-center",
                    active ? "bg-primary-500 text-white" : "bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary",
                )}>
                    <Icon className="w-4 h-4" />
                </div>
                <span className={cn("text-sm font-medium", active ? "text-primary-700 dark:text-primary-400" : "text-text-primary")}>
          {label}
        </span>
            </div>
            {active && <Check className="w-4 h-4 text-primary-500" />}
        </button>
    );
}

function SectionHeader({ label }: { label: string }) {
    return (
        <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-2 mt-5 first:mt-0">
            {label}
        </p>
    );
}

function RowItem({ icon: Icon, iconBg, iconColor, label, sublabel, right, onClick, danger }: {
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
                "flex items-center gap-3 w-full px-4 py-3.5 rounded-2xl transition-all text-left",
                onClick ? "active:scale-[0.98] hover:bg-black/[0.025] dark:hover:bg-white/[0.04]" : "cursor-default",
                danger && "hover:bg-danger-light dark:hover:bg-danger/10",
            )}
        >
            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center shrink-0", iconBg, iconColor)}>
                <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium", danger ? "text-danger" : "text-text-primary")}>{label}</p>
                {sublabel && <p className="text-xs text-text-tertiary mt-0.5">{sublabel}</p>}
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
    const [logoutOpen, setLogoutOpen] = useState(false);

    const handleTheme = (v: Theme) => { selection(); setTheme(v); };
    const handleLogout = () => { impact("medium"); logout(); navigate({ to: "/login" }); };

    const initials = user?.username?.slice(0, 2).toUpperCase() ?? "?";
    const roleLabel = user?.role === "SUPER_ADMIN" ? "Super Admin" : "Business Owner";

    return (
        <>
            <div className="max-w-[640px] mx-auto px-4 py-6 pb-10 space-y-0">

                {/* Avatar + name */}
                <div className="flex flex-col items-center pt-2 pb-8">
                    <div className="w-20 h-20 rounded-[28px] bg-primary-500 flex items-center justify-center text-white text-2xl font-bold mb-4 shadow-lg">
                        {initials}
                    </div>
                    <h1 className="text-xl font-bold text-text-primary font-display">{user?.username ?? "Admin"}</h1>
                    <span className="text-sm text-text-tertiary mt-1">{roleLabel}</span>
                </div>

                {/* Appearance */}
                <SectionHeader label="Appearance" />
                <Card padding="none">
                    <div className="px-2 py-2 space-y-0.5">
                        {THEME_OPTIONS.map((opt) => (
                            <ThemeRow key={opt.value} {...opt} current={theme} onSelect={handleTheme} />
                        ))}
                    </div>
                </Card>

                {/* Subscription — demo preview */}
                <SectionHeader label="Subscription" />
                <Card padding="none" className="overflow-hidden">
                    {/* Current plan banner */}
                    <div className="px-5 py-4 bg-gradient-to-r from-primary-500/10 to-primary-400/5 dark:from-primary-500/20 dark:to-primary-400/10 border-b border-border-subtle">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-2 mb-0.5">
                                    <Crown className="w-4 h-4 text-primary-500" />
                                    <span className="text-sm font-bold text-text-primary">Free Plan</span>
                                </div>
                                <p className="text-xs text-text-tertiary">1 bot, 1 group, limited analytics</p>
                            </div>
                            <span className="text-[10px] font-semibold text-primary-500 bg-primary-50 dark:bg-primary-500/15 px-2.5 py-1 rounded-full">
                Active
              </span>
                        </div>
                    </div>
                    <div className="px-2 py-2 space-y-0.5">
                        <RowItem
                            icon={Crown}
                            iconBg="bg-warning-light dark:bg-warning/15"
                            iconColor="text-warning"
                            label="Upgrade to Pro"
                            sublabel="Coming soon"
                            right={
                                <span className="text-[10px] font-semibold text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-0.5 rounded-full">Soon</span>
                            }
                        />
                    </div>
                </Card>

                {/* Payment history — demo preview */}
                <SectionHeader label="Billing" />
                <Card padding="none">
                    <div className="px-2 py-2 space-y-0.5">
                        <RowItem
                            icon={CreditCard}
                            iconBg="bg-info-light dark:bg-info/15"
                            iconColor="text-info"
                            label="Payment Methods"
                            sublabel="Coming soon"
                            right={
                                <span className="text-[10px] font-semibold text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-0.5 rounded-full">Soon</span>
                            }
                        />
                        <RowItem
                            icon={Clock}
                            iconBg="bg-black/[0.04] dark:bg-white/[0.06]"
                            iconColor="text-text-secondary"
                            label="Payment History"
                            sublabel="No payments yet"
                            right={<span className="text-xs text-text-tertiary">-</span>}
                        />
                    </div>
                </Card>

                {/* Account */}
                <SectionHeader label="Account" />
                <Card padding="none">
                    <div className="px-2 py-2">
                        <RowItem
                            icon={LogOut}
                            iconBg="bg-danger-light dark:bg-danger/15"
                            iconColor="text-danger"
                            label="Sign out"
                            danger
                            onClick={() => setLogoutOpen(true)}
                        />
                    </div>
                </Card>

                <p className="text-center text-[11px] text-text-tertiary pt-6">
                    Shantajor v1.0 - @shantajorbot
                </p>
            </div>

            {/* Logout confirm */}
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