import { useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart, Bar,
} from "recharts";
import {
    AltArrowLeft, AltArrowRight, ChartSquare, ClockCircle,
    Database, Pulse, ServerMinimalistic,
} from "@solar-icons/react";
import { Card, CardTitle } from "@/components/ui/card";
import { useGeminiKeys, useGeminiKeysDetail, useCreditUsage } from "@/hooks";
import { cn } from "@/lib/utils";
import type { KeyStat, ApiKeyDetail, ModelUsage } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/api-monitor")({
    beforeLoad: ({ context }) => {
        if (context.auth.user?.role !== "SUPER_ADMIN") {
            throw redirect({ to: "/" });
        }
    },
    component: ApiMonitorPage,
});

function fmtUsd(v: number) {
    return `$${v.toFixed(3)}`;
}

function fmtTokens(n: number) {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
    return String(n);
}

function getKeyStatus(key: KeyStat): "active" | "near" | "limited" | "cooldown" {
    if (key.backingOff) return "cooldown";
    if (key.rpm >= key.rpmLimit) return "limited";
    if (key.rpm >= key.rpmLimit * 0.8) return "near";
    return "active";
}

const STATUS_STYLE = {
    active:   { pill: "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/15", dot: "bg-emerald-500", bar: "bg-emerald-500" },
    near:     { pill: "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/15",         dot: "bg-amber-500",   bar: "bg-amber-500" },
    limited:  { pill: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-500/15",                 dot: "bg-red-500",     bar: "bg-red-500" },
    cooldown: { pill: "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-500/15",         dot: "bg-amber-500",   bar: "bg-amber-500" },
};

function CreditAreaChart({ days }: { days: { date: string; costUsd: number }[] }) {
    const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
    const data = [...days].reverse().map(d => ({
        date: new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        cost: d.costUsd,
    }));
    return (
        <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={data} margin={{ top: 8, right: 4, left: -12, bottom: 0 }}>
                <defs>
                    <linearGradient id="am-grad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="4 5" stroke="currentColor"
                               className="text-black/[0.06] dark:text-white/[0.08]" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 9, fill: "currentColor", opacity: 0.4 }}
                       tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 9, fill: "currentColor", opacity: 0.4 }}
                       tickLine={false} axisLine={false}
                       tickFormatter={(v: number) => `$${v.toFixed(2)}`} width={44} />
                <Tooltip
                    contentStyle={{
                        borderRadius: "14px",
                        border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(0,0,0,0.07)",
                        background: isDark ? "rgba(28,28,30,0.97)" : "rgba(255,255,255,0.97)",
                        fontSize: "12px",
                        color: isDark ? "#F2F2F4" : "#1C1917",
                    }}
                    formatter={(v) => [fmtUsd(typeof v === "number" ? v : 0), "Cost"]}
                />
                <Area type="monotone" dataKey="cost" stroke="#6366f1" strokeWidth={2}
                      fill="url(#am-grad)" dot={false} activeDot={{ r: 3, strokeWidth: 0 }} />
            </AreaChart>
        </ResponsiveContainer>
    );
}

function DailyBarChart({ days }: { days: { date: string; costUsd: number }[] }) {
    const isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
    const data = [...days].slice(0, 14).reverse().map(d => ({
        date: new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        cost: d.costUsd,
    }));
    return (
        <ResponsiveContainer width="100%" height={90}>
            <BarChart data={data} margin={{ top: 4, right: 0, left: -20, bottom: 0 }} barSize={10}>
                <XAxis dataKey="date" tick={{ fontSize: 8, fill: "currentColor", opacity: 0.35 }}
                       tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <Tooltip
                    contentStyle={{
                        borderRadius: "10px",
                        border: isDark ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(0,0,0,0.07)",
                        background: isDark ? "rgba(28,28,30,0.97)" : "rgba(255,255,255,0.97)",
                        fontSize: "11px",
                        color: isDark ? "#F2F2F4" : "#1C1917",
                    }}
                    formatter={(v) => [fmtUsd(typeof v === "number" ? v : 0), "Cost"]}
                />
                <Bar dataKey="cost" fill="#6366f1" radius={[4, 4, 0, 0]} opacity={0.75} />
            </BarChart>
        </ResponsiveContainer>
    );
}

function ModelBreakdownRow({ model }: { model: ModelUsage }) {
    const { t } = useTranslation();
    const isLite = model.modelId.toLowerCase().includes("lite");
    return (
        <div className="rounded-2xl bg-black/[0.025] dark:bg-white/[0.035] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                    <span className={cn(
                        "text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shrink-0",
                        isLite
                            ? "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
                            : "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
                    )}>
                        {isLite ? "Lite" : "Flash"}
                    </span>
                    <span className="text-[11px] font-mono text-text-secondary truncate">{model.modelId}</span>
                </div>
                <span className="text-sm font-bold text-indigo-500 tabular-nums shrink-0">{fmtUsd(model.estimatedCostUsd)}</span>
            </div>
            <div className="grid grid-cols-4 gap-2">
                <div>
                    <p className="text-[9px] text-text-tertiary mb-0.5">{t("apiMonitor.prompt")}</p>
                    <p className="text-xs font-semibold text-text-primary tabular-nums">{fmtTokens(model.promptTokens)}</p>
                </div>
                <div>
                    <p className="text-[9px] text-text-tertiary mb-0.5">{t("apiMonitor.output")}</p>
                    <p className="text-xs font-semibold text-text-primary tabular-nums">{fmtTokens(model.outputTokens)}</p>
                </div>
                <div>
                    <p className="text-[9px] text-text-tertiary mb-0.5 flex items-center gap-0.5">
                        {t("apiMonitor.search")}
                        <span title={t("apiMonitor.searchTokensNote")} className="opacity-40 cursor-help text-[8px]">ⓘ</span>
                    </p>
                    <p className="text-xs font-semibold text-text-tertiary tabular-nums">{fmtTokens(model.searchTokens)}</p>
                </div>
                <div>
                    <p className="text-[9px] text-text-tertiary mb-0.5">Calls</p>
                    <p className="text-xs font-semibold text-text-primary tabular-nums">{model.callCount.toLocaleString()}</p>
                </div>
            </div>
        </div>
    );
}

function KeyCard({ keyData, detail, expanded, onToggle }: {
    keyData: KeyStat;
    detail?: ApiKeyDetail;
    expanded: boolean;
    onToggle: () => void;
}) {
    const { t } = useTranslation();
    const status = getKeyStatus(keyData);
    const styles = STATUS_STYLE[status];
    const rpmPct = keyData.rpmLimit > 0 ? Math.min(100, (keyData.rpm / keyData.rpmLimit) * 100) : 0;
    const totalTokens = keyData.promptTokens24h + keyData.outputTokens24h;
    const hasBreakdown = (keyData.modelBreakdown ?? []).length > 0;

    return (
        <div className={cn(
            "rounded-3xl border overflow-hidden transition-all duration-200",
            "bg-white dark:bg-white/[0.03] border-black/[0.06] dark:border-white/[0.06]",
            expanded && "border-indigo-200 dark:border-indigo-500/30 shadow-sm shadow-indigo-500/5",
        )}>
            <button onClick={onToggle} className="w-full px-4 pt-4 pb-3.5 text-left active:bg-black/[0.02] dark:active:bg-white/[0.03] transition-colors">
                <div className="flex items-start gap-3">
                    <div className={cn(
                        "w-2 h-2 rounded-full shrink-0 mt-1.5",
                        styles.dot,
                        status === "active" && "animate-pulse",
                    )} />
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                            <span className="text-xs font-mono font-semibold text-text-primary truncate flex-1">
                                {keyData.keyHash}
                            </span>
                            <span className={cn("text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full shrink-0", styles.pill)}>
                                {t(`apiMonitor.keyStatus.${status}`)}
                            </span>
                        </div>

                        <div className="space-y-1 mb-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[10px] text-text-tertiary">
                                    {keyData.rpm} / {keyData.rpmLimit} RPM
                                    {keyData.inFlight > 0 && (
                                        <span className="ml-2 text-indigo-500 font-semibold">
                                            · {keyData.inFlight} {t("apiMonitor.inFlight")}
                                        </span>
                                    )}
                                </span>
                                <span className="text-[10px] font-semibold text-text-tertiary tabular-nums">{rpmPct.toFixed(0)}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                                <div
                                    className={cn("h-full rounded-full transition-all duration-700", styles.bar)}
                                    style={{ width: `${rpmPct}%` }}
                                />
                            </div>
                        </div>

                        <div className="flex items-center gap-4 flex-wrap">
                            <div>
                                <p className="text-[9px] text-text-tertiary">{t("apiMonitor.tokens24h")}</p>
                                <p className="text-sm font-bold text-text-primary tabular-nums">{fmtTokens(totalTokens)}</p>
                            </div>
                            {(keyData.totalCostUsd24h ?? 0) > 0 && (
                                <div>
                                    <p className="text-[9px] text-text-tertiary">{t("apiMonitor.cost24h")}</p>
                                    <p className="text-sm font-bold text-indigo-500 tabular-nums">{fmtUsd(keyData.totalCostUsd24h ?? 0)}</p>
                                </div>
                            )}
                            {detail && (
                                <div>
                                    <p className="text-[9px] text-text-tertiary">{t("apiMonitor.projectedMonthly")}</p>
                                    <p className="text-sm font-bold text-text-secondary tabular-nums">{fmtUsd(detail.projectedCostUsdMonth)}</p>
                                </div>
                            )}
                        </div>

                        {keyData.backingOff && keyData.backOffRemainingMs > 0 && (
                            <p className="text-[10px] text-amber-500 mt-2 flex items-center gap-1">
                                <ClockCircle size={10} />
                                {t("apiMonitor.backoffRemaining", { time: Math.ceil(keyData.backOffRemainingMs / 1000) + "s" })}
                            </p>
                        )}
                    </div>
                    <div className={cn(
                        "shrink-0 w-5 h-5 rounded-full flex items-center justify-center border border-black/[0.08] dark:border-white/[0.08] transition-transform duration-200",
                        expanded && "rotate-90",
                    )}>
                        <AltArrowRight size={11} className="text-text-tertiary" />
                    </div>
                </div>
            </button>

            {expanded && hasBreakdown && (
                <div className="px-4 pb-4 space-y-2 border-t border-black/[0.05] dark:border-white/[0.05] pt-3 bg-black/[0.01] dark:bg-white/[0.01]">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider mb-2.5">
                        {t("apiMonitor.modelBreakdown")}
                    </p>
                    {(keyData.modelBreakdown ?? []).map(m => (
                        <ModelBreakdownRow key={m.modelId} model={m} />
                    ))}
                    <p className="text-[9px] text-text-tertiary mt-1 px-0.5">
                        {t("apiMonitor.searchTokensNote")}
                    </p>
                </div>
            )}
        </div>
    );
}

function BillingStatCards({ creditUsage }: {
    creditUsage: { totalCostUsd: number; avgDailyCostUsd: number; projectedMonthlyUsd: number; days: { date: string; costUsd: number }[] };
}) {
    const { t } = useTranslation();
    return (
        <div className="grid grid-cols-3 gap-2.5">
            {[
                { label: t("apiMonitor.today"),         value: fmtUsd(creditUsage.days[0]?.costUsd ?? 0), accent: false },
                { label: t("apiMonitor.avgDaily"),       value: fmtUsd(creditUsage.avgDailyCostUsd),       accent: false },
                { label: t("apiMonitor.projectedMonth"), value: fmtUsd(creditUsage.projectedMonthlyUsd),   accent: true  },
            ].map(({ label, value, accent }) => (
                <div key={label} className={cn(
                    "rounded-2xl px-3 py-2.5",
                    accent
                        ? "bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20"
                        : "bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.05]",
                )}>
                    <p className="text-[9px] text-text-tertiary mb-0.5 truncate">{label}</p>
                    <p className={cn("text-base font-bold tabular-nums leading-tight", accent ? "text-indigo-600 dark:text-indigo-400" : "text-text-primary")}>
                        {value}
                    </p>
                </div>
            ))}
        </div>
    );
}

function PlatformTotals({ geminiKeys }: { geminiKeys: KeyStat[] }) {
    const { t } = useTranslation();
    const allModels = geminiKeys.flatMap(k => k.modelBreakdown ?? []);
    if (!allModels.length) return null;

    const byModel = allModels.reduce<Record<string, { prompt: number; output: number; search: number; calls: number; cost: number }>>((acc, m) => {
        if (!acc[m.modelId]) acc[m.modelId] = { prompt: 0, output: 0, search: 0, calls: 0, cost: 0 };
        const entry = acc[m.modelId]!;
        entry.prompt += m.promptTokens;
        entry.output += m.outputTokens;
        entry.search += m.searchTokens;
        entry.calls  += m.callCount;
        entry.cost   += m.estimatedCostUsd;
        return acc;
    }, {});

    const totalCost = geminiKeys.reduce((s, k) => s + (k.totalCostUsd24h ?? 0), 0);

    return (
        <Card>
            <CardTitle className="mb-3">{t("apiMonitor.platformTotals")}</CardTitle>
            <div className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
                {Object.entries(byModel).map(([modelId, totals]) => {
                    const isLite = modelId.toLowerCase().includes("lite");
                    return (
                        <div key={modelId} className="py-3 first:pt-0 last:pb-0">
                            <div className="flex items-center justify-between gap-3 mb-2">
                                <div className="flex items-center gap-2 min-w-0">
                                    <span className={cn(
                                        "text-[9px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider shrink-0",
                                        isLite
                                            ? "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
                                            : "bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
                                    )}>
                                        {isLite ? "Lite" : "Flash"}
                                    </span>
                                    <span className="text-[10px] font-mono text-text-secondary truncate">{modelId}</span>
                                </div>
                                <p className="text-sm font-bold text-indigo-500 tabular-nums shrink-0">{fmtUsd(totals.cost)}</p>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <div>
                                    <p className="text-[9px] text-text-tertiary">{t("apiMonitor.prompt")}</p>
                                    <p className="text-xs font-semibold text-text-primary tabular-nums">{fmtTokens(totals.prompt)}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] text-text-tertiary">{t("apiMonitor.output")}</p>
                                    <p className="text-xs font-semibold text-text-primary tabular-nums">{fmtTokens(totals.output)}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] text-text-tertiary">{t("apiMonitor.search")}</p>
                                    <p className="text-xs font-semibold text-text-tertiary tabular-nums">{fmtTokens(totals.search)}</p>
                                </div>
                                <div>
                                    <p className="text-[9px] text-text-tertiary">Calls</p>
                                    <p className="text-xs font-semibold text-text-primary tabular-nums">{totals.calls.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
            <div className="flex items-center justify-between pt-3 mt-1 border-t border-black/[0.06] dark:border-white/[0.07]">
                <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wider">{t("apiMonitor.totalToday")}</p>
                <p className="text-base font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">{fmtUsd(totalCost)}</p>
            </div>
        </Card>
    );
}

function ApiMonitorPage() {
    const { t } = useTranslation();
    const { data: geminiKeys = [], isFetching: keysFetching } = useGeminiKeys();
    const { data: keyDetails = [] } = useGeminiKeysDetail();
    const { data: creditUsage } = useCreditUsage(30);
    const [expandedKey, setExpandedKey] = useState<string | null>(null);
    const [chartDays, setChartDays] = useState<7 | 30>(30);

    const chartData = creditUsage ? creditUsage.days.slice(0, chartDays) : [];
    const hasKeys = geminiKeys.length > 0;

    return (
        <div className="animate-in">

            {/* Mobile header */}
            <div className="lg:hidden flex items-center gap-2 mb-5">
                <Link to="/">
                    <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary active:scale-90 transition-all shrink-0">
                        <AltArrowLeft size={16} />
                    </button>
                </Link>
                <div className="flex-1 min-w-0">
                    <h1 className="text-base font-bold text-text-primary leading-tight">{t("apiMonitor.title")}</h1>
                    <p className="text-[11px] text-text-tertiary truncate">{t("apiMonitor.subtitle")}</p>
                </div>
                {keysFetching && (
                    <span className="flex items-center gap-1 text-[9px] text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-1 rounded-full shrink-0">
                        <Pulse size={9} className="text-emerald-500 animate-pulse" />
                        Live
                    </span>
                )}
            </div>

            {/* Desktop header */}
            <div className="hidden lg:block mb-6">
                <Link to="/">
                    <button className="flex items-center gap-1.5 text-sm text-text-tertiary hover:text-text-primary transition-colors mb-3">
                        <AltArrowLeft size={14} />
                        {t("nav.dashboard")}
                    </button>
                </Link>
                <div className="flex items-end justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary">{t("apiMonitor.title")}</h1>
                        <p className="text-sm text-text-tertiary mt-0.5">{t("apiMonitor.subtitle")}</p>
                    </div>
                    {keysFetching && (
                        <span className="flex items-center gap-1.5 text-[10px] text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-3 py-1.5 rounded-full mb-1">
                            <Pulse size={10} className="text-emerald-500 animate-pulse" />
                            {t("apiMonitor.liveRefresh")}
                        </span>
                    )}
                </div>
            </div>

            {/* Billing stat cards — always at top */}
            {creditUsage && (
                <div className="mb-5">
                    <BillingStatCards creditUsage={creditUsage} />
                </div>
            )}

            {/* Desktop two-column / Mobile single column */}
            <div className="lg:grid lg:grid-cols-[1fr_360px] lg:gap-6 space-y-5 lg:space-y-0">

                {/* Left: API Keys + Platform Totals */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <ServerMinimalistic size={15} weight="BoldDuotone" className="text-indigo-500" />
                            <p className="text-sm font-bold text-text-primary">{t("apiMonitor.keysSection")}</p>
                            {hasKeys && (
                                <span className="text-[10px] font-bold text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-1.5 py-0.5 rounded-full">
                                    {geminiKeys.length}
                                </span>
                            )}
                        </div>
                        <span className="text-[9px] text-text-tertiary">{t("apiMonitor.liveRefresh")}</span>
                    </div>

                    {!hasKeys ? (
                        <Card>
                            <div className="flex flex-col items-center justify-center py-12 text-center">
                                <Database size={28} weight="LineDuotone" className="text-text-tertiary mb-2" />
                                <p className="text-sm text-text-secondary">{t("apiMonitor.noKeys")}</p>
                            </div>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {geminiKeys.map((key) => (
                                <KeyCard
                                    key={key.keyHash}
                                    keyData={key}
                                    detail={keyDetails.find(d => d.keyHash === key.keyHash)}
                                    expanded={expandedKey === key.keyHash}
                                    onToggle={() => setExpandedKey(expandedKey === key.keyHash ? null : key.keyHash)}
                                />
                            ))}
                        </div>
                    )}

                    {hasKeys && (
                        <PlatformTotals geminiKeys={geminiKeys} />
                    )}
                </div>

                {/* Right: Billing charts + recent days table */}
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <ChartSquare size={15} weight="BoldDuotone" className="text-indigo-500" />
                        <p className="text-sm font-bold text-text-primary">{t("apiMonitor.billingSection")}</p>
                    </div>

                    {creditUsage ? (
                        <>
                            <Card>
                                <div className="flex items-center justify-between mb-3">
                                    <p className="text-xs font-semibold text-text-secondary">{t("apiMonitor.chartTitle")}</p>
                                    <div className="flex gap-1">
                                        {([7, 30] as const).map(d => (
                                            <button
                                                key={d}
                                                onClick={() => setChartDays(d)}
                                                className={cn(
                                                    "text-[10px] font-semibold px-2.5 py-0.5 rounded-full transition-colors",
                                                    chartDays === d
                                                        ? "bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400"
                                                        : "text-text-tertiary hover:text-text-secondary",
                                                )}
                                            >
                                                {d === 7 ? t("apiMonitor.days7") : t("apiMonitor.days30")}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <CreditAreaChart days={chartData} />
                            </Card>

                            <Card>
                                <p className="text-xs font-semibold text-text-secondary mb-3">{t("apiMonitor.last14Days")}</p>
                                <DailyBarChart days={creditUsage.days} />
                            </Card>

                            <Card>
                                <CardTitle className="mb-3">{t("apiMonitor.recentDays")}</CardTitle>
                                <div className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
                                    {creditUsage.days.slice(0, 7).map(day => (
                                        <div key={day.date} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                                            <div>
                                                <p className="text-xs font-medium text-text-primary tabular-nums">
                                                    {new Date(day.date).toLocaleDateString(undefined, { month: "short", day: "numeric", weekday: "short" })}
                                                </p>
                                                <p className="text-[10px] text-text-tertiary">
                                                    {day.callCount.toLocaleString()} calls · {fmtTokens(day.promptTokens + day.outputTokens)} tok
                                                </p>
                                            </div>
                                            <p className="text-sm font-bold text-indigo-500 tabular-nums">{fmtUsd(day.costUsd)}</p>
                                        </div>
                                    ))}
                                </div>
                            </Card>
                        </>
                    ) : (
                        <Card>
                            <div className="flex flex-col items-center justify-center py-12">
                                <ChartSquare size={28} weight="LineDuotone" className="text-text-tertiary mb-2" />
                                <p className="text-sm text-text-secondary">{t("apiMonitor.noData")}</p>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </div>
    );
}