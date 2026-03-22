import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Sun, Moon, Monitor, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme, type Theme } from "@/lib/theme";
import { useHaptics } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/theme" as any)({
    component: ThemePage,
});

const OPTIONS: {
    value: Theme;
    label: string;
    description: string;
    icon: React.ElementType;
    preview: "light" | "dark" | "split";
}[] = [
    {
        value: "light",
        label: "Light",
        description: "Warm cream surfaces, orange accents",
        icon: Sun,
        preview: "light",
    },
    {
        value: "dark",
        label: "Dark",
        description: "Cool gray surfaces, crisp contrast",
        icon: Moon,
        preview: "dark",
    },
    {
        value: "system",
        label: "System",
        description: "Follows your device setting automatically",
        icon: Monitor,
        preview: "split",
    },
];

// ── Tiny phone preview ────────────────────────────────────────────────────────

function PhonePreview({ mode }: { mode: "light" | "dark" | "split" }) {
    const isDark = mode === "dark";
    const isSplit = mode === "split";

    const bg = isDark ? "#111113" : "#FFF7F0";
    const card = isDark ? "#1A1A1E" : "rgba(255,255,255,0.85)";
    const border = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.07)";
    const textPrimary = isDark ? "#F2F2F4" : "#1C1917";
    const textSecondary = isDark ? "#9494A0" : "#78716C";
    const textTertiary = isDark ? "#5A5A68" : "#A8A29E";
    const navBg = isDark ? "#121216" : "rgba(255,255,255,0.80)";
    const statIconBg = isDark ? "rgba(249,115,22,0.12)" : "#FFF7ED";

    // For split preview we render half-and-half

    return (
        <div
            className="relative overflow-hidden rounded-2xl mx-auto"
            style={{ width: 80, height: 136, border: `1.5px solid ${border}` }}
        >
            {isSplit ? (
                <>
                    {/* Left half — light */}
                    <div style={{ position: "absolute", inset: 0, background: "#FFF7F0", clipPath: "inset(0 50% 0 0)" }} />
                    {/* Right half — dark */}
                    <div style={{ position: "absolute", inset: 0, background: "#111113", clipPath: "inset(0 0 0 50%)" }} />
                    {/* Divider */}
                    <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, background: "rgba(249,115,22,0.5)" }} />
                    {/* Shared overlay elements */}
                    <div style={{ position: "absolute", top: 0, inset: "0 0 auto 0", height: 20, display: "flex", alignItems: "center", paddingLeft: 6, gap: 4, zIndex: 2 }}>
                        <div style={{ width: 10, height: 10, borderRadius: 3, background: "#F97316" }} />
                        <div style={{ width: 22, height: 5, borderRadius: 2, background: "#FFF7F0", opacity: 0.7 }} />
                    </div>
                </>
            ) : (
                <div style={{ position: "absolute", inset: 0, background: bg }} />
            )}

            {!isSplit && (
                <>
                    {/* Header */}
                    <div style={{ position: "absolute", top: 0, inset: "0 0 auto 0", height: 20, display: "flex", alignItems: "center", paddingLeft: 6, gap: 4, background: card, borderBottom: `1px solid ${border}` }}>
                        <div style={{ width: 10, height: 10, borderRadius: 3, background: "#F97316" }} />
                        <div style={{ width: 22, height: 5, borderRadius: 2, background: textTertiary }} />
                    </div>
                    {/* Content */}
                    <div style={{ position: "absolute", top: 22, left: 6, right: 6 }}>
                        <div style={{ height: 5, width: 44, borderRadius: 2, background: textPrimary, marginBottom: 3 }} />
                        <div style={{ height: 3, width: 32, borderRadius: 2, background: textTertiary, marginBottom: 6 }} />
                        {/* Stat cards */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4, marginBottom: 5 }}>
                            {[statIconBg, statIconBg].map((bg, i) => (
                                <div key={i} style={{ background: card, border: `1px solid ${border}`, borderRadius: 6, padding: 4 }}>
                                    <div style={{ width: 8, height: 8, borderRadius: 3, background: bg, marginBottom: 3 }} />
                                    <div style={{ height: 6, width: 14, borderRadius: 2, background: textPrimary, marginBottom: 2 }} />
                                    <div style={{ height: 3, width: 20, borderRadius: 2, background: textTertiary }} />
                                </div>
                            ))}
                        </div>
                        {/* Card */}
                        <div style={{ background: card, border: `1px solid ${border}`, borderRadius: 8, padding: 5 }}>
                            <div style={{ height: 4, width: 30, borderRadius: 2, background: textPrimary, marginBottom: 4 }} />
                            {[0, 1, 2].map((i) => (
                                <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: i < 2 ? 4 : 0, padding: "3px 4px", borderRadius: 4 }}>
                                    <div style={{ width: 6, height: 6, borderRadius: 2, background: "#F97316", opacity: 0.7 }} />
                                    <div style={{ height: 3, flex: 1, borderRadius: 2, background: textSecondary }} />
                                </div>
                            ))}
                        </div>
                    </div>
                    {/* Nav */}
                    <div style={{ position: "absolute", bottom: 0, inset: "auto 0 0 0", height: 18, display: "flex", justifyContent: "space-around", alignItems: "center", background: navBg, borderTop: `1px solid ${border}` }}>
                        {["#F97316", textTertiary, textTertiary].map((color, i) => (
                            <div key={i} style={{ width: 10, height: 10, borderRadius: 3, background: color, opacity: i === 0 ? 0.2 : 0.15, border: `1.5px solid ${color}` }} />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

// ── Mobile option card ────────────────────────────────────────────────────────

function MobileOptionCard({
                              option,
                              active,
                              onClick,
                          }: {
    option: (typeof OPTIONS)[0];
    active: boolean;
    onClick: () => void;
}) {
    const Icon = option.icon;
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "w-full text-left rounded-3xl border-2 p-4 transition-all duration-200 active:scale-[0.98]",
                active
                    ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10"
                    : "border-transparent bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.05]",
            )}
        >
            <div className="flex items-center gap-4">
                <PhonePreview mode={option.preview} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                        <Icon className={cn("w-4 h-4", active ? "text-primary-500" : "text-text-tertiary")} />
                        <span className={cn("text-sm font-bold", active ? "text-primary-700 dark:text-primary-400" : "text-text-primary")}>
              {option.label}
            </span>
                        {active && (
                            <span className="ml-auto w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </span>
                        )}
                    </div>
                    <p className="text-xs text-text-secondary">{option.description}</p>
                </div>
            </div>
        </button>
    );
}

// ── Desktop option card ───────────────────────────────────────────────────────

function DesktopOptionCard({
                               option,
                               active,
                               onClick,
                           }: {
    option: (typeof OPTIONS)[0];
    active: boolean;
    onClick: () => void;
}) {
    const Icon = option.icon;
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "relative text-left rounded-3xl border-2 p-6 transition-all duration-200",
                "focus:outline-none hover:scale-[1.02] active:scale-[0.99]",
                active
                    ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10 shadow-lg shadow-primary-200/30 dark:shadow-primary-900/30"
                    : "border-transparent bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.05] hover:border-black/[0.06]",
            )}
        >
            {active && (
                <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-primary-500 flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-white" />
                </div>
            )}
            <div className="flex flex-col items-center gap-4">
                <PhonePreview mode={option.preview} />
                <div className="text-center">
                    <div className="flex items-center justify-center gap-1.5 mb-1">
                        <Icon className={cn("w-4 h-4", active ? "text-primary-500" : "text-text-tertiary")} />
                        <span className={cn("text-sm font-bold", active ? "text-primary-700 dark:text-primary-400" : "text-text-primary")}>
              {option.label}
            </span>
                    </div>
                    <p className="text-xs text-text-secondary">{option.description}</p>
                </div>
            </div>
        </button>
    );
}

// ── Page ──────────────────────────────────────────────────────────────────────

function ThemePage() {
    const { theme, resolvedTheme, setTheme } = useTheme();
    const { impact } = useHaptics();

    const handleSelect = (t: Theme) => {
        impact("medium");
        setTheme(t);
    };

    return (
        <div className="animate-in">
            {/* Back */}
            <div className="mb-4">
                <Link to="/">
                    <Button variant="ghost" size="sm">
                        <ArrowLeft className="w-4 h-4" />
                        Home
                    </Button>
                </Link>
            </div>

            {/* Header */}
            <div className="mb-8">
                <h1 className="text-xl font-bold text-text-primary font-display">Appearance</h1>
                <p className="text-sm text-text-secondary mt-1">
                    Choose how Shantajor looks for you
                </p>
            </div>

            {/* ── Mobile layout: vertical stack ── */}
            <div className="flex flex-col gap-3 lg:hidden">
                {OPTIONS.map((opt) => (
                    <MobileOptionCard
                        key={opt.value}
                        option={opt}
                        active={theme === opt.value}
                        onClick={() => handleSelect(opt.value)}
                    />
                ))}
            </div>

            {/* ── Desktop layout: 3-column card grid ── */}
            <div className="hidden lg:grid lg:grid-cols-3 lg:gap-5">
                {OPTIONS.map((opt) => (
                    <DesktopOptionCard
                        key={opt.value}
                        option={opt}
                        active={theme === opt.value}
                        onClick={() => handleSelect(opt.value)}
                    />
                ))}
            </div>

            {/* Current resolved theme note */}
            <p className="text-xs text-text-tertiary text-center mt-8">
                Currently using{" "}
                <span className="font-semibold text-text-secondary">{resolvedTheme}</span>
                {" "}mode
            </p>
        </div>
    );
}