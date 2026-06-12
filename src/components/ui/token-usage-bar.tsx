import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import type { TokenUsage } from "@/lib/types";

function formatCooldown(ms: number): string {
    const totalSeconds = Math.ceil(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    if (h > 0) return `${h}h ${m}m`;
    return `${m}m`;
}

function formatTokens(n: number): string {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
    return String(n);
}

interface TokenUsageBarProps {
    tokenUsage: TokenUsage | null | undefined;
    compact?: boolean;
    /** Optional caption so the fraction is never bare (e.g. "Token sarfi · 24 soat"). */
    label?: string;
}

export function TokenUsageBar({ tokenUsage, compact = false, label }: TokenUsageBarProps) {
    const { t } = useTranslation();

    if (!tokenUsage) return null;

    const { tokensUsed24h, tokenBudget24h, usagePct, inCooldown, cooldownRemainingMs } = tokenUsage;
    const unit = t("tokenUsage.unit");

    const barColor =
        inCooldown || usagePct > 85 ? "bg-zk-danger" :
            usagePct > 60 ? "bg-zk-warning" :
                "bg-zk-success";

    const pct = Math.min(100, usagePct);

    if (inCooldown) {
        return (
            <div className={cn("flex items-center gap-1.5", compact ? "mt-1.5" : "mt-2")}>
                <div className="flex-1 h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                    <div className="h-full w-full bg-zk-danger/60 rounded-full" />
                </div>
                <span className="text-[10px] font-semibold text-zk-danger shrink-0">
                    {t("tokenUsage.cooldown")} {formatCooldown(cooldownRemainingMs)}
                </span>
            </div>
        );
    }

    const pctColor =
        usagePct > 85 ? "text-zk-danger" : usagePct > 60 ? "text-zk-warning" : "text-zk-tertiary";

    return (
        <div className={cn("space-y-1", compact ? "mt-2" : "mt-2")}>
            <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-zk-tertiary zk-tnum">
                    {label ? `${label}: ` : ""}{formatTokens(tokensUsed24h)} / {formatTokens(tokenBudget24h)} {unit}
                </span>
                <span className={cn("text-[10px] font-semibold zk-tnum shrink-0", pctColor)}>
                    {usagePct.toFixed(1)}%
                </span>
            </div>
            <div className="h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                <div
                    className={cn("h-full rounded-full transition-all duration-500", barColor)}
                    style={{ width: `${pct}%` }}
                />
            </div>
        </div>
    );
}
