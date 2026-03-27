import { useState } from "react";
import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";
import { useTranslation } from "react-i18next";

interface MoodChartProps {
    distribution: Record<string, number>;
    loading?: boolean;
}

const moodMeta: Record<string, { emoji: string; label: string; color: string; bar: string; bg: string; ring: string }> = {
    engaged:  { emoji: "🔥", label: "Engaged",  color: "text-primary-600 dark:text-primary-400", bar: "bg-primary-500",  bg: "bg-primary-50 dark:bg-primary-500/20",  ring: "ring-primary-300 dark:ring-primary-500/50" },
    amused:   { emoji: "😄", label: "Amused",   color: "text-success",                          bar: "bg-success",      bg: "bg-success-light dark:bg-success/15",    ring: "ring-success/40" },
    neutral:  { emoji: "😐", label: "Neutral",  color: "text-stone-500 dark:text-stone-400",    bar: "bg-stone-400",    bg: "bg-stone-100 dark:bg-stone-700/40",      ring: "ring-stone-300 dark:ring-stone-500/50" },
    bored:    { emoji: "🥱", label: "Bored",    color: "text-warning",                          bar: "bg-warning",      bg: "bg-warning-light dark:bg-warning/15",    ring: "ring-warning/40" },
    tired:    { emoji: "😴", label: "Tired",    color: "text-stone-400 dark:text-stone-500",    bar: "bg-stone-300",    bg: "bg-stone-50 dark:bg-stone-800/40",       ring: "ring-stone-200 dark:ring-stone-600/50" },
    annoyed:  { emoji: "😤", label: "Annoyed",  color: "text-danger",                           bar: "bg-danger",       bg: "bg-danger-light dark:bg-danger/15",      ring: "ring-danger/40" },
};

const defaultMeta = { emoji: "😐", label: "Other", color: "text-stone-500", bar: "bg-stone-400", bg: "bg-stone-100", ring: "ring-stone-200" };

function getMeta(mood: string) {
    return moodMeta[mood] ?? { ...defaultMeta, label: mood.charAt(0).toUpperCase() + mood.slice(1) };
}

export function MoodChart({ distribution, loading = false }: MoodChartProps) {
    const { t } = useTranslation();
    const { impact, selection } = useHaptics();
    const [active, setActive] = useState<string | null>(null);

    const entries = Object.entries(distribution)
        .filter(([, c]) => c > 0)
        .sort(([, a], [, b]) => b - a);
    const total = entries.reduce((sum, [, c]) => sum + c, 0);

    const handleTap = (mood: string) => {
        if (active === mood) {
            selection();
            setActive(null);
        } else {
            impact("light");
            setActive(mood);
        }
    };

    if (entries.length === 0 || total === 0) {
        return (
            <Card>
                <CardTitle className="mb-1">{t("moodChart.title")}</CardTitle>
                <p className="text-xs text-text-tertiary mb-4">{t("moodChart.subtitle")}</p>
                <p className="text-sm text-text-tertiary text-center py-8">{t("moodChart.noData")}</p>
            </Card>
        );
    }

    const activeEntry = active ? entries.find(([m]) => m === active) : null;
    const activeMeta  = active ? getMeta(active) : null;
    const activePct   = activeEntry ? Math.round((activeEntry[1] / total) * 100) : 0;

    return (
        <Card className={cn("transition-opacity duration-200", loading && "opacity-60")}>
            <div className="flex items-start justify-between mb-1">
                <CardTitle>{t("moodChart.title")}</CardTitle>
                {active && (
                    <button
                        onClick={() => { selection(); setActive(null); }}
                        className="text-[10px] text-text-tertiary hover:text-text-secondary transition-colors"
                    >
                        clear
                    </button>
                )}
            </div>
            <p className="text-xs text-text-tertiary mb-5">{t("moodChart.tapHint")}</p>

            {/* Mood bubble grid */}
            <div className="grid grid-cols-3 gap-2.5 mb-5">
                {entries.map(([mood, count]) => {
                    const meta = getMeta(mood);
                    const pct  = Math.round((count / total) * 100);
                    const isActive = active === mood;
                    const isDimmed = active !== null && !isActive;

                    return (
                        <button
                            key={mood}
                            onClick={() => handleTap(mood)}
                            className={cn(
                                "flex flex-col items-center gap-1.5 rounded-2xl py-3.5 px-2 transition-all duration-200 active:scale-95",
                                meta.bg,
                                isActive && cn("ring-2", meta.ring, "scale-[1.03]"),
                                isDimmed && "opacity-40",
                            )}
                        >
              <span className={cn("text-2xl transition-transform duration-200", isActive && "scale-110")}>
                {meta.emoji}
              </span>
                            <span className={cn("text-[11px] font-semibold", meta.color)}>{t(`moodChart.moods.${mood}`, { defaultValue: meta.label })}</span>
                            <div className="flex items-baseline gap-1">
                                <span className="text-base font-bold text-text-primary tabular-nums">{count}</span>
                                <span className="text-[10px] text-text-tertiary">{pct}%</span>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Active mood detail strip */}
            <div className={cn(
                "overflow-hidden transition-all duration-300 ease-out",
                activeEntry ? "max-h-20 mb-4 opacity-100" : "max-h-0 mb-0 opacity-0",
            )}>
                {activeEntry && activeMeta && (
                    <div className={cn("rounded-2xl px-4 py-3 flex items-center gap-3", activeMeta.bg)}>
                        <span className="text-3xl">{activeMeta.emoji}</span>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1.5">
                                <span className={cn("text-sm font-semibold", activeMeta.color)}>{t(`moodChart.moods.${active}`, { defaultValue: activeMeta.label })}</span>
                                <span className="text-xs font-bold text-text-primary tabular-nums">{activeEntry[1]} {t("moodChart.chats")}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                                <div
                                    className={cn("h-full rounded-full transition-all duration-700 ease-out", activeMeta.bar)}
                                    style={{ width: `${activePct}%` }}
                                />
                            </div>
                        </div>
                        <span className={cn("text-xl font-bold tabular-nums shrink-0", activeMeta.color)}>{activePct}%</span>
                    </div>
                )}
            </div>

            {/* Proportion strip */}
            <div className="flex gap-0.5 h-2 rounded-full overflow-hidden">
                {entries.map(([mood, count]) => {
                    const meta = getMeta(mood);
                    const pct  = (count / total) * 100;
                    const isActive = active === mood;
                    return (
                        <div
                            key={mood}
                            onClick={() => handleTap(mood)}
                            className={cn(
                                "transition-all duration-500 cursor-pointer",
                                meta.bar,
                                !isActive && active !== null && "opacity-30",
                            )}
                            style={{ width: `${pct}%` }}
                            title={`${t(`moodChart.moods.${mood}`, { defaultValue: getMeta(mood).label })}: ${count} (${Math.round(pct)}%)`}
                        />
                    );
                })}
            </div>
            <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] text-text-tertiary">{t("moodChart.totalConversations", { count: total })}</span>
                {active === null && entries.length > 0 && (() => {
                    const top = entries[0]!;
                    const topMeta = getMeta(top[0]);
                    return (
                        <span className="text-[10px] text-text-tertiary">
              {topMeta.emoji} {Math.round((top[1] / total) * 100)}% {t(`moodChart.moods.${top[0]}`, { defaultValue: topMeta.label }).toLowerCase()}
            </span>
                    );
                })()}
            </div>
        </Card>
    );
}