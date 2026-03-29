import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Crown, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useMySubscription, useSubscriptionHistory } from "@/hooks";
import { useTranslation } from "react-i18next";
import { useHaptics } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";
import i18n from "@/lib/i18n.ts";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/subscription-history" as any)({
    component: SubscriptionHistoryPage,
});

function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString(i18n.language === 'ru' ? 'ru-RU' : 'uz-UZ', {
        month: "short", day: "numeric", year: "numeric",
    });
}

function SubscriptionHistoryPage() {
    const { t} = useTranslation();
    const navigate = useNavigate();
    const { impact } = useHaptics();
    const { data: current, isLoading: currentLoading } = useMySubscription();
    const { data: history, isLoading: historyLoading } = useSubscriptionHistory();
    const [exiting, setExiting] = useState(false);

    const handleBack = () => {
        impact("light");
        setExiting(true);
        setTimeout(() => navigate({ to: "/profile" as any }), 170);
    };

    return (
        <div
            className={cn(
                "flex flex-col",
                "h-[calc(100dvh-48px)] lg:h-[calc(100dvh-64px)]",
                exiting ? "animate-slide-out-right" : "animate-slide-in-right",
            )}
            style={{ animationDelay: exiting ? "0ms" : "30ms" }}
        >

            {/* Fixed header */}
            <div className="flex items-center gap-3 mb-5 shrink-0">
                <button onClick={handleBack}
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-lg font-bold text-text-primary font-display leading-tight">{t("subscriptionHistory.title")}</h1>
                    <p className="text-xs text-text-tertiary mt-0.5">{t("subscriptionHistory.subtitle")}</p>
                </div>
            </div>

            {/* Current plan — fixed, doesn't scroll */}
            <div className="shrink-0 mb-4 max-w-xl">
                <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-1.5">{t("subscriptionHistory.currentPlanLabel")}</p>
                {currentLoading ? (
                    <Card padding="sm">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] animate-pulse shrink-0" />
                            <div className="space-y-2 flex-1">
                                <div className="h-4 w-24 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
                                <div className="h-3 w-32 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] animate-pulse" />
                            </div>
                        </div>
                    </Card>
                ) : current ? (
                    <Card padding="none" className="overflow-hidden">
                        <div className="relative px-5 py-4">
                            <div className="absolute inset-0 bg-gradient-to-br from-primary-500/10 to-transparent dark:from-primary-500/20 dark:to-transparent" />
                            <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-primary-400/10" />
                            <div className="relative flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
                                    <Crown className="w-5 h-5 text-primary-500" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <p className="text-sm font-bold text-text-primary">
                                            {current.plan.charAt(0) + current.plan.slice(1).toLowerCase()} {t("subscriptionHistory.planSuffix")}
                                        </p>
                                        <span className={cn("text-[10px] font-bold px-2 py-0.5 rounded-full",
                                            current.status === "active"
                                                ? "text-success bg-success-light dark:bg-success/15"
                                                : "text-text-tertiary bg-black/[0.06] dark:bg-white/[0.08]"
                                        )}>
                      {current.status === "active" ? t("subscriptionHistory.active") : t("subscriptionHistory.inactive")}
                    </span>
                                    </div>
                                    <p className="text-xs text-text-tertiary mt-0.5">
                                        {t("common.started")} {formatDate(current.startedAt)}
                                        {current.expiresAt && ` · ${t("subscriptionHistory.expires")} ${formatDate(current.expiresAt)}`}
                                    </p>
                                </div>
                            </div>
                            {current.limits && (
                                <div className="relative mt-4 grid grid-cols-3 gap-2">
                                    {[
                                        { label: t("subscriptionHistory.limits.maxBots"),   value: current.limits.maxBots === 0 ? t("subscriptionHistory.limits.none") : String(current.limits.maxBots) },
                                        { label: t("subscriptionHistory.limits.maxGroups"), value: String(current.limits.maxGroups) },
                                        { label: t("subscriptionHistory.limits.rateCap"),   value: current.limits.responseRateCap === -1 ? t("subscriptionHistory.limits.none") : `${current.limits.responseRateCap}%` },
                                    ].map(({ label, value }) => (
                                        <div key={label} className="bg-black/[0.03] dark:bg-white/[0.05] rounded-xl px-3 py-2">
                                            <p className="text-[10px] text-text-tertiary">{label}</p>
                                            <p className="text-xs font-bold text-text-primary mt-0.5">{value}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Card>
                ) : (
                    <Card padding="sm">
                        <p className="text-sm text-text-tertiary">{t("subscriptionHistory.noActivePlan")}</p>
                    </Card>
                )}
            </div>

            {/* History list — fills remaining height, scrolls seamlessly */}
            <div className="flex-1 min-h-0 flex flex-col max-w-xl">
                <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-1.5 shrink-0">{t("subscriptionHistory.historyLabel")}</p>

                {historyLoading ? (
                    <div className="space-y-2">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-black/[0.025] dark:bg-white/[0.04] animate-pulse">
                                <div className="w-9 h-9 rounded-xl bg-black/[0.06] dark:bg-white/[0.08] shrink-0" />
                                <div className="space-y-1.5 flex-1">
                                    <div className="h-3.5 w-20 rounded-md bg-black/[0.06] dark:bg-white/[0.08]" />
                                    <div className="h-2.5 w-28 rounded-md bg-black/[0.04] dark:bg-white/[0.06]" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : history && history.length > 0 ? (
                    <div className="flex-1 min-h-0 overflow-y-auto scrollbar-none rounded-3xl">
                        <Card padding="none" className="overflow-hidden">
                            <div className="divide-y divide-border-subtle">
                                {history.map((entry, i) => (
                                    <div key={entry.id} className={cn(
                                        "flex items-center gap-3 px-4 py-3.5",
                                        i === 0 && "rounded-t-3xl",
                                        i === history.length - 1 && "rounded-b-3xl",
                                    )}>
                                        <div className={cn(
                                            "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                                            entry.status === "active"
                                                ? "bg-success-light dark:bg-success/15"
                                                : "bg-black/[0.04] dark:bg-white/[0.06]",
                                        )}>
                                            <Crown className={cn("w-4 h-4", entry.status === "active" ? "text-success" : "text-text-tertiary")} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-text-primary leading-tight">
                                                {entry.plan.charAt(0) + entry.plan.slice(1).toLowerCase()} {t("subscriptionHistory.planSuffix")}
                                            </p>
                                            <p className="text-[11px] text-text-tertiary mt-0.5">
                                                {formatDate(entry.startedAt)}
                                                {entry.expiresAt && ` → ${formatDate(entry.expiresAt)}`}
                                            </p>
                                        </div>
                                        <span className={cn(
                                            "text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0",
                                            entry.status === "active"
                                                ? "text-success bg-success-light dark:bg-success/15"
                                                : "text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06]",
                                        )}>
                      {entry.status === "active" ? t("subscriptionHistory.active") : t("subscriptionHistory.inactive")}
                    </span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </div>
                ) : (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="flex flex-col items-center text-center py-8">
                            <div className="w-12 h-12 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center mb-3">
                                <Clock className="w-5 h-5 text-text-tertiary" />
                            </div>
                            <p className="text-sm font-semibold text-text-primary mb-0.5">{t("subscriptionHistory.noHistory")}</p>
                            <p className="text-xs text-text-tertiary">{t("subscriptionHistory.noHistoryDesc")}</p>
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
}