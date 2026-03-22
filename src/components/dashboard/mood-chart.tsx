import { Card, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MoodChartProps {
    distribution: Record<string, number>;
}

const moodMeta: Record<string, { emoji: string; color: string; bg: string }> = {
    neutral: { emoji: "😐", color: "bg-stone-400", bg: "bg-stone-100" },
    amused: { emoji: "😄", color: "bg-success", bg: "bg-success-light" },
    engaged: { emoji: "🔥", color: "bg-primary-500", bg: "bg-primary-50 dark:bg-primary-500/15" },
    bored: { emoji: "🥱", color: "bg-warning", bg: "bg-warning-light" },
    annoyed: { emoji: "😤", color: "bg-danger", bg: "bg-danger-light" },
    tired: { emoji: "😴", color: "bg-stone-300", bg: "bg-stone-50" },
};

const defaultMeta = { emoji: "😐", color: "bg-stone-400", bg: "bg-stone-100" };

function getMoodMeta(mood: string) {
    return moodMeta[mood] ?? defaultMeta;
}

export function MoodChart({ distribution }: MoodChartProps) {
    const entries = Object.entries(distribution).sort(
        ([, a], [, b]) => b - a,
    );
    const total = entries.reduce((sum, [, count]) => sum + count, 0);

    if (entries.length === 0 || total === 0) {
        return (
            <Card>
                <CardTitle className="mb-4">Mood Distribution</CardTitle>
                <p className="text-sm text-text-tertiary text-center py-6">
                    No mood data yet
                </p>
            </Card>
        );
    }

    const maxCount = Math.max(...entries.map(([, c]) => c));

    return (
        <Card>
            <CardTitle className="mb-5">Mood Distribution</CardTitle>
            <div className="space-y-3">
                {entries.map(([mood, count]) => {
                    const meta = getMoodMeta(mood);
                    const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;

                    return (
                        <div key={mood} className="flex items-center gap-3">
                            <div className="w-16 flex items-center gap-1.5 shrink-0">
                                <span className="text-sm">{meta.emoji}</span>
                                <span className="text-xs text-text-secondary capitalize">
                  {mood}
                </span>
                            </div>
                            <div className="flex-1 h-6 rounded-full bg-black/[0.03] dark:bg-white/[0.06] overflow-hidden relative">
                                <div
                                    className={cn(
                                        "h-full rounded-full transition-all duration-700 ease-out",
                                        meta.color,
                                    )}
                                    style={{ width: `${Math.max(pct, 4)}%` }}
                                />
                            </div>
                            <span className="w-8 text-right text-xs font-semibold text-text-primary tabular-nums">
                {count}
              </span>
                        </div>
                    );
                })}
            </div>

            {/* Summary strip */}
            <div className="mt-5 flex gap-1 h-2 rounded-full overflow-hidden">
                {entries.map(([mood, count]) => {
                    const meta = getMoodMeta(mood);
                    const pct = (count / total) * 100;
                    return (
                        <div
                            key={mood}
                            className={cn("transition-all duration-500", meta.color)}
                            style={{ width: `${pct}%` }}
                            title={`${mood}: ${count} (${Math.round(pct)}%)`}
                        />
                    );
                })}
            </div>
        </Card>
    );
}