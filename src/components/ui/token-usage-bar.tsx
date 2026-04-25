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
}

export function TokenUsageBar({ tokenUsage, compact = false }: TokenUsageBarProps) {
    const { t } = useTranslation();

    if (!tokenUsage) return null;

    const { tokensUsed24h, tokenBudget24h, usagePct, inCooldown, cooldownRemainingMs } = tokenUsage;

    const barColor =
        inCooldown ? "bg-danger" :
            usagePct > 85 ? "bg-danger" :
                usagePct > 60 ? "bg-warning" :
                    "bg-success";

    const pct = Math.min(100, usagePct);

    if (inCooldown) {
        return (
            <div className={cn("flex items-center gap-1.5", compact ? "mt-1.5" : "mt-2")}>
                <div className="flex-1 h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                    <div className="h-full w-full bg-danger/60 rounded-full" />
                </div>
                <span className="text-[10px] font-semibold text-danger shrink-0">
                    {t("tokenUsage.cooldown")} {formatCooldown(cooldownRemainingMs)}
                </span>
            </div>
        );
    }

    return (
        <div className={cn("space-y-0.5", compact ? "mt-1.5" : "mt-2")}>
            <div className="flex items-center justify-between">
                <span className="text-[10px] text-text-tertiary">
                    {formatTokens(tokensUsed24h)} / {formatTokens(tokenBudget24h)}
                </span>
                <span className={cn(
                    "text-[10px] font-semibold",
                    usagePct > 85 ? "text-danger" : usagePct > 60 ? "text-warning" : "text-text-tertiary",
                )}>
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