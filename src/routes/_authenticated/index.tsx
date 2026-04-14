import { useState, useRef, useCallback, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
    Users2, Zap, Bot, Scroll, Radio, Network,
    TrendingUp, MessageCircleQuestion, PhoneForwarded, BarChart2,
    AlertCircle, Layers, Loader2, MessagesSquare, X,
    CheckCircle2, Circle, ArrowRight,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { HintChip } from "@/components/ui/hint-chip";
import { MoodChart } from "@/components/dashboard";
import {
    useAnalyticsSummary, useBots,
    useInsightsSummary, useInsightsUnanswered,
    useInsightsTopQuestions, useInsightsHandoff,
    useInsightsSentiment,
} from "@/hooks";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "react-i18next";
import { useHaptics } from "@/hooks/use-haptics.ts";
import { cn } from "@/lib/utils";
import type { RegisteredBot } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/")({
    component: DashboardPage,
});

const WELCOME_KEY = "zyrak_seen_dashboard";

type SentKey = "positive" | "neutral" | "negative" | "frustrated";
const SENT_LEGEND:  SentKey[] = ["positive", "neutral", "negative", "frustrated"];
const SENT_LABEL_KEYS: Record<SentKey, string> = {
    positive:   "dashboard.sentiment.positive",
    neutral:    "dashboard.sentiment.neutral",
    negative:   "dashboard.sentiment.negative",
    frustrated: "dashboard.sentiment.frustrated",
};

function StatValue({ value, loading, className }: { value: string | number; loading: boolean; className?: string }) {
    if (loading) return <div className={cn("h-6 w-10 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse", className)} />;
    return <span className={className}>{value}</span>;
}

function DayPills({ days, onDaysChange }: { days: 7 | 14 | 30; onDaysChange: (d: 7 | 14 | 30) => void }) {
    const { impact } = useHaptics();
    return (
        <div className="flex gap-1">
            {([7, 14, 30] as const).map((d) => (
                <button key={d}
                        onClick={() => { impact("light"); onDaysChange(d); }}
                        className={cn(
                            "px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all active:scale-95",
                            days === d ? "bg-primary-500 text-white" : "bg-black/[0.04] dark:bg-white/[0.06] text-text-tertiary",
                        )}
                >{d}d</button>
            ))}
        </div>
    );
}

function WelcomeBanner({ onDismiss }: { onDismiss: () => void }) {
    const { t } = useTranslation();
    return (
        <div className="relative flex items-start gap-3 px-4 py-3.5 rounded-2xl bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 mb-4 animate-in">
            <div className="w-8 h-8 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text-primary mb-0.5">
                    {t("hints.dashboardWelcomeTitle")}
                </p>
                <p className="text-xs text-text-secondary leading-relaxed mb-2.5">
                    {t("hints.dashboardWelcomeDesc")}
                </p>
                <Link to="/bots/new">
                    <button className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline">
                        {t("hints.dashboardWelcomeCta")}
                        <ArrowRight className="w-3 h-3" />
                    </button>
                </Link>
            </div>
            <button
                onClick={onDismiss}
                className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-text-tertiary hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors"
            >
                <X className="w-3.5 h-3.5" />
            </button>
        </div>
    );
}

function OnboardingChecklist({ bot }: { bot: RegisteredBot | null }) {
    const { t } = useTranslation();

    const step1Done = true;
    const step2Done = bot?.groupId != null;
    const step3Done = bot?.onboardingStatus === "healthy";

    const steps = [
        { label: t("hints.setupStep1"), done: step1Done },
        { label: t("hints.setupStep2"), done: step2Done },
        { label: t("hints.setupStep3"), done: step3Done },
    ];

    return (
        <Card className="mb-4 animate-in">
            <div className="flex items-center justify-between mb-3">
                <CardTitle>{t("hints.setupBannerTitle")}</CardTitle>
                {step3Done && (
                    <span className="text-[10px] font-semibold text-success bg-success-light dark:bg-success/15 px-2 py-0.5 rounded-full">
                        {t("hints.setupComplete")}
                    </span>
                )}
            </div>
            <p className="text-xs text-text-secondary mb-3">{t("hints.setupBannerDesc")}</p>
            <div className="space-y-2">
                {steps.map((step, i) => (
                    <div key={i} className="flex items-center gap-2.5">
                        {step.done
                            ? <CheckCircle2 className="w-4 h-4 text-success shrink-0" />
                            : <Circle className="w-4 h-4 text-text-tertiary shrink-0" />
                        }
                        <span className={cn(
                            "text-xs",
                            step.done ? "text-text-tertiary line-through" : "text-text-primary font-medium",
                        )}>
                            {step.label}
                        </span>
                    </div>
                ))}
            </div>
        </Card>
    );
}

function MessageRow({ userName, messageText, occurredAt, messageLink, variant, onTap }: {
    userName: string;
    messageText: string;
    occurredAt: string;
    messageLink: string | null;
    variant: "unanswered" | "handoff";
    onTap: () => void;
}) {
    const date = new Date(occurredAt).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    const isHandoff = variant === "handoff";

    const handleOpen = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (messageLink) window.open(messageLink, "_blank", "noopener,noreferrer");
    };

    return (
        <div
            onClick={onTap}
            className={cn(
                "flex items-start gap-3 rounded-2xl px-4 py-3 transition-all active:scale-[0.98]",
                isHandoff ? "bg-danger-light dark:bg-danger/10" : "bg-black/[0.025] dark:bg-white/[0.04]",
            )}
        >
            <div className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5",
                isHandoff ? "bg-danger/15 text-danger" : "bg-primary-50 dark:bg-primary-500/15 text-primary-500",
            )}>
                {userName.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-semibold text-text-primary">{userName}</span>
                    <span className="text-[10px] text-text-tertiary">{date}</span>
                </div>
                <p className="text-xs text-text-secondary line-clamp-2">{messageText}</p>
            </div>
            {messageLink && (
                <button onClick={handleOpen}
                        className="shrink-0 mt-0.5 p-1.5 rounded-lg hover:bg-black/[0.06] dark:hover:bg-white/[0.08] text-text-tertiary hover:text-primary-500 transition-colors"
                        title="Open in Telegram"
                >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/>
                        <line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                </button>
            )}
        </div>
    );
}

function BotInsightsPanel({ bot, days, onDaysChange }: {
    bot: RegisteredBot;
    days: 7 | 14 | 30;
    onDaysChange: (d: 7 | 14 | 30) => void;
}) {
    const { t } = useTranslation();
    const { impact } = useHaptics();
    const { data: summary, isLoading: ls, isFetching: fs } = useInsightsSummary(bot.id, days);
    const { data: sentiment, isLoading: lsen, isFetching: fsen } = useInsightsSentiment(bot.id, 30);

    const numLoading = ls || fs;
    const chartFetch = lsen || fsen;

    const summaryStats = [
        { label: t("dashboard.insights.totalChats"),     value: summary?.totalInteractions ?? 0,    icon: <TrendingUp className="w-4 h-4" />,            color: "text-primary-500", bg: "bg-primary-50 dark:bg-primary-500/15" },
        { label: t("dashboard.insights.notAnswered"),    value: summary?.unansweredCount ?? 0,       icon: <MessageCircleQuestion className="w-4 h-4" />, color: "text-warning",    bg: "bg-warning-light dark:bg-warning/15" },
        { label: t("dashboard.insights.needsPerson"),    value: summary?.pendingHandoffCount ?? 0,   icon: <PhoneForwarded className="w-4 h-4" />,        color: "text-danger",     bg: "bg-danger-light dark:bg-danger/15" },
        { label: t("dashboard.insights.happyCustomers"), value: summary ? `${summary.positiveRatePct.toFixed(0)}%` : "-", icon: <BarChart2 className="w-4 h-4" />, color: "text-success", bg: "bg-success-light dark:bg-success/15" },
    ];

    const SERIES: { key: SentKey; stroke: string; fill: string; fillDark: string }[] = [
        { key: "positive",   stroke: "#22c55e", fill: "rgba(34,197,94,0.15)",   fillDark: "rgba(34,197,94,0.12)" },
        { key: "neutral",    stroke: "#3b82f6", fill: "rgba(59,130,246,0.15)",  fillDark: "rgba(59,130,246,0.12)" },
        { key: "negative",   stroke: "#f97316", fill: "rgba(249,115,22,0.15)",  fillDark: "rgba(249,115,22,0.12)" },
        { key: "frustrated", stroke: "#ef4444", fill: "rgba(239,68,68,0.15)",   fillDark: "rgba(239,68,68,0.12)" },
    ];

    const SentimentChart = ({ tall }: { tall?: boolean }) => {
        const W = 320;
        const h = tall ? 200 : 120;
        const padT = 16, padB = tall ? 52 : 28, padL = 40, padR = 8;
        const data = sentiment?.slice(-21) ?? [];
        const n = data.length;

        if (lsen) return <div className={cn("rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse", tall ? "h-52" : "h-32")} />;
        if (!data.length) return <p className="text-sm text-text-tertiary text-center py-8">{t("dashboard.noData")}</p>;

        const maxVal = Math.max(...data.flatMap(d => [d.positive, d.neutral, d.negative, d.frustrated]), 1);
        const px = (i: number) => padL + (n === 1 ? (W - padL - padR) / 2 : (i / (n - 1)) * (W - padL - padR));
        const py = (v: number) => padT + (1 - v / maxVal) * (h - padT - padB);

        const smooth = (pts: [number, number][]) => pts.reduce((p, [x, y], i) => {
            if (i === 0) return `M${x},${y}`;
            const prev2 = pts[i - 1]!;
            const [px2, py2] = prev2;
            const cp = (x - px2) * 0.45;
            return `${p} C${px2 + cp},${py2} ${x - cp},${y} ${x},${y}`;
        }, "");

        const yTicks = [0, 0.25, 0.5, 0.75, 1].map(f => Math.round(maxVal * f));
        const formatK = (v: number) => v >= 1000000 ? `${(v / 1000000).toFixed(0)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}K` : String(v);
        const labelStep = Math.max(1, Math.floor(n / 4));
        const labeledIdx = data.map((_, i) => i).filter(i => i % labelStep === 0 || i === n - 1);

        // Compute per-label trend % vs previous labeled point
        const trends: Record<number, number | null> = {};
        labeledIdx.forEach((idx, li) => {
            if (li === 0) { trends[idx] = null; return; }
            const prev = labeledIdx[li - 1] ?? 0;
            const sumCur = SERIES.reduce((s, { key }) => s + (data[idx]?.[key] ?? 0), 0);
            const sumPrev = SERIES.reduce((s, { key }) => s + (data[prev]?.[key] ?? 0), 0);
            trends[idx] = sumPrev > 0 ? Math.round(((sumCur - sumPrev) / sumPrev) * 100) : null;
        });

        return (
            <div className={cn("transition-opacity duration-200", chartFetch && "opacity-50")}>
                <svg width="100%" viewBox={`0 0 ${W} ${h}`} preserveAspectRatio="none" className="overflow-visible">
                    <defs>
                        {SERIES.map(({ key, stroke }) => (
                            <linearGradient key={key} id={`sg2-${key}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={stroke} stopOpacity="0.25" />
                                <stop offset="100%" stopColor={stroke} stopOpacity="0.02" />
                            </linearGradient>
                        ))}
                    </defs>

                    {/* Dashed horizontal grid lines */}
                    {yTicks.map((tick, i) => {
                        const y = py(tick);
                        return (
                            <g key={i}>
                                <line x1={padL} x2={W - padR} y1={y} y2={y}
                                      stroke="currentColor" strokeWidth="0.75"
                                      strokeDasharray="4 5"
                                      className="text-black/[0.08] dark:text-white/[0.10]" />
                                <text x={padL - 6} y={y + 4} textAnchor="end"
                                      fontSize="9" fill="currentColor"
                                      className="fill-text-tertiary" opacity="0.55">
                                    {formatK(tick)}
                                </text>
                            </g>
                        );
                    })}

                    {/* Area fills */}
                    {SERIES.map(({ key }) => {
                        const pts = data.map((d, i) => [px(i), py(d[key])] as [number, number]);
                        const linePath = smooth(pts);
                        const areaPath = `${linePath} L${px(n - 1)},${py(0)} L${px(0)},${py(0)} Z`;
                        return <path key={key} d={areaPath} fill={`url(#sg2-${key})`} />;
                    })}

                    {/* Smooth lines — thicker */}
                    {SERIES.map(({ key, stroke }) => {
                        const pts = data.map((d, i) => [px(i), py(d[key])] as [number, number]);
                        return (
                            <path key={key} d={smooth(pts)}
                                  fill="none" stroke={stroke} strokeWidth="2.5"
                                  strokeLinecap="round" strokeLinejoin="round" />
                        );
                    })}

                    {/* X date labels */}
                    {tall && labeledIdx.map(i => (
                        <text key={i} x={px(i)} y={h - (trends[i] !== null ? 30 : 10)}
                              textAnchor="middle" fontSize="9"
                              fill="currentColor" opacity="0.45"
                              className="fill-text-tertiary uppercase tracking-wide">
                            {new Date(data[i]?.date ?? "").toLocaleDateString(undefined, { month: "short", day: "numeric" }).toUpperCase()}
                        </text>
                    ))}
                </svg>

                {/* Trend badges below date labels */}
                {tall && (
                    <div className="flex mt-1" style={{ paddingLeft: padL, paddingRight: padR }}>
                        {labeledIdx.map((idx) => {
                            const trend = trends[idx] ?? null;
                            if (trend === null || trend === undefined) return <div key={idx} className="flex-1" />;
                            const pos = trend >= 0;
                            return (
                                <div key={idx} className="flex-1 flex justify-center">
                                    <div className={cn(
                                        "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full border text-[9px] font-bold",
                                        pos
                                            ? "border-emerald-400/40 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                                            : "border-red-400/40 bg-red-50 dark:bg-red-500/10 text-danger",
                                    )}>
                                        <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                                            {pos
                                                ? <path d="M1 6L4 2L7 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                                : <path d="M1 2L4 6L7 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                                            }
                                        </svg>
                                        {pos ? "+" : ""}{trend}%
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Legend */}
                <div className="flex gap-3 flex-wrap mt-3">
                    {SENT_LEGEND.map((k) => (
                        <div key={k} className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full shrink-0"
                                 style={{ backgroundColor: SERIES.find(s => s.key === k)?.stroke ?? "#888" }} />
                            <span className="text-[11px] text-text-tertiary">{t(SENT_LABEL_KEYS[k])}</span>
                        </div>
                    ))}
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-3">
            {/* Mobile layout */}
            <div className="lg:hidden space-y-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-text-tertiary">{t("dashboard.botPerformance")}</span>
                        <HintChip text={t("hints.insightsPanel")} />
                    </div>
                    <DayPills days={days} onDaysChange={onDaysChange} />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                    {summaryStats.map(({ label, value, icon, color, bg }) => (
                        <Card key={label} padding="sm" onClick={() => impact("light")}>
                            <div className={cn("w-7 h-7 rounded-xl flex items-center justify-center mb-2", bg, color)}>{icon}</div>
                            <StatValue value={value} loading={numLoading} className="text-lg font-bold text-text-primary block" />
                            <div className="text-[11px] text-text-secondary mt-0.5">{label}</div>
                        </Card>
                    ))}
                </div>

                <Card onClick={() => impact("light")}>
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-1.5">
                            <CardTitle>{t("dashboard.customerMood")}</CardTitle>
                            <HintChip text={t("hints.sentimentChart")} />
                        </div>
                        <span className="text-[10px] text-text-tertiary">{t("dashboard.moodSubtitle")}</span>
                    </div>
                    <SentimentChart />
                </Card>
            </div>

            {/* Desktop layout */}
            <div className="hidden lg:block space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-text-tertiary">{t("dashboard.botPerformance")}</span>
                        <HintChip text={t("hints.insightsPanel")} />
                    </div>
                    <DayPills days={days} onDaysChange={onDaysChange} />
                </div>
                <div className="grid grid-cols-4 gap-3">
                    {summaryStats.map(({ label, value, icon, color, bg }) => (
                        <Card key={label} padding="sm" onClick={() => impact("light")}>
                            <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-2", bg, color)}>{icon}</div>
                            <StatValue value={value} loading={numLoading} className="text-xl font-bold text-text-primary block" />
                            <div className="text-[11px] text-text-secondary mt-0.5">{label}</div>
                        </Card>
                    ))}
                </div>
                <Card onClick={() => impact("light")}>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-1.5">
                            <CardTitle>{t("dashboard.customerMood")}</CardTitle>
                            <HintChip text={t("hints.sentimentChart")} />
                        </div>
                        <span className="text-[10px] text-text-tertiary">{t("dashboard.moodSubtitle")}</span>
                    </div>
                    <SentimentChart tall />
                </Card>
            </div>
        </div>
    );
}

function MessagesPanel({ bot, days, onDaysChange }: {
    bot: RegisteredBot;
    days: 7 | 14 | 30;
    onDaysChange: (d: 7 | 14 | 30) => void;
}) {
    const { t } = useTranslation();
    const { impact, selection } = useHaptics();
    type MsgSection = "handoff" | "unanswered" | "questions";
    const [section, setSection] = useState<MsgSection>("handoff");
    const unansweredScrollRef = useRef<HTMLDivElement>(null);
    const handoffScrollRef    = useRef<HTMLDivElement>(null);

    const { data: unansweredData, isLoading: lu, isFetching: fu, isFetchingNextPage: luNext, hasNextPage: luHasNext, fetchNextPage: luFetch } = useInsightsUnanswered(bot.id, days);
    const { data: topQuestions, isLoading: lt, isFetching: ft } = useInsightsTopQuestions(bot.id, days);
    const { data: handoffData, isLoading: lh, isFetching: fh, isFetchingNextPage: lhNext, hasNextPage: lhHasNext, fetchNextPage: lhFetch } = useInsightsHandoff(bot.id, days);

    const unansweredItems = unansweredData?.pages.flatMap((p) => p.content) ?? [];
    const handoffItems    = handoffData?.pages.flatMap((p) => p.content) ?? [];
    const unansweredTotal = unansweredData?.pages[0]?.totalElements ?? 0;
    const handoffTotal    = handoffData?.pages[0]?.totalElements ?? 0;
    const topFetch        = lt || ft;

    const handleUnansweredScroll = useCallback(() => {
        const el = unansweredScrollRef.current;
        if (!el) return;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 80 && luHasNext && !luNext) luFetch();
    }, [luHasNext, luNext, luFetch]);

    const handleHandoffScroll = useCallback(() => {
        const el = handoffScrollRef.current;
        if (!el) return;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 80 && lhHasNext && !lhNext) lhFetch();
    }, [lhHasNext, lhNext, lhFetch]);

    useEffect(() => {
        const el = unansweredScrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleUnansweredScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleUnansweredScroll);
    }, [handleUnansweredScroll]);

    useEffect(() => {
        const el = handoffScrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleHandoffScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleHandoffScroll);
    }, [handleHandoffScroll]);

    const renderMsgList = (
        variant: "unanswered" | "handoff",
        items: Array<{ id: number; userName: string; messageText: string; occurredAt: string; messageLink: string | null }>,
        loading: boolean,
        fetching: boolean,
        loadingNext: boolean,
        scrollRef: React.RefObject<HTMLDivElement | null>,
    ) => {
        if (loading) return (
            <div className="space-y-2">
                {[1, 2, 3].map(i => <div key={i} className="h-16 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />)}
            </div>
        );
        if (items.length === 0) return (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-success">
                <AlertCircle className="w-4 h-4" />
                <span>{variant === "unanswered" ? t("dashboard.messages.allAnswered") : t("dashboard.messages.noEscalations")}</span>
            </div>
        );
        return (
            <div ref={scrollRef} className={cn("overflow-y-auto scrollbar-none max-h-[55vh] lg:max-h-[400px] space-y-2 rounded-2xl overflow-hidden transition-opacity duration-200", fetching && "opacity-60")}>
                {items.map((msg) => (
                    <MessageRow key={msg.id} userName={msg.userName} messageText={msg.messageText}
                                occurredAt={msg.occurredAt} messageLink={msg.messageLink} variant={variant}
                                onTap={() => impact("light")} />
                ))}
                {loadingNext && <div className="flex justify-center py-3"><Loader2 className="w-4 h-4 text-primary-400 animate-spin" /></div>}
            </div>
        );
    };

    const maxCount = topQuestions?.[0]?.count ?? 1;

    const renderTopQuestions = () => {
        if (lt) return (
            <div className="space-y-2">
                {[1,2,3,4].map(i => <div key={i} className="h-14 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />)}
            </div>
        );
        if (!topQuestions || topQuestions.length === 0) return (
            <p className="text-sm text-text-tertiary text-center py-10">{t("dashboard.noData")}</p>
        );
        return (
            <div className="overflow-y-auto scrollbar-none max-h-[55vh] lg:max-h-[400px] space-y-2 rounded-2xl overflow-hidden">
                {topQuestions.map((q, i) => (
                    <div key={i} onClick={() => impact("light")}
                         className="flex items-center gap-3 rounded-2xl px-4 py-3 bg-black/[0.025] dark:bg-white/[0.04] active:scale-[0.98] transition-transform"
                    >
                        <div className="w-7 h-7 rounded-full bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center text-primary-500 text-[11px] font-bold shrink-0">
                            {i + 1}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                            <p className="text-xs text-text-secondary leading-snug">{q.messageText}</p>
                            <div className="h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                                <div className="h-full bg-primary-400 rounded-full transition-all duration-500"
                                     style={{ width: `${(q.count / maxCount) * 100}%` }} />
                            </div>
                        </div>
                        <StatValue value={`${q.count}×`} loading={topFetch} className="text-[11px] font-bold text-text-tertiary shrink-0" />
                    </div>
                ))}
            </div>
        );
    };

    const sections: Array<{ id: MsgSection; label: string; icon: React.ElementType; count?: number; activeColor: string; badgeColor: string }> = [
        { id: "handoff",    label: t("dashboard.insights.needsPerson"), icon: PhoneForwarded,       count: handoffTotal,    activeColor: "border-danger text-danger",    badgeColor: "bg-danger/15 text-danger" },
        { id: "unanswered", label: t("dashboard.insights.notAnswered"),  icon: MessageCircleQuestion, count: unansweredTotal, activeColor: "border-warning text-warning",  badgeColor: "bg-warning/15 text-warning" },
        { id: "questions",  label: t("dashboard.messages.topQuestions"), icon: BarChart2,                                     activeColor: "border-primary-400 text-primary-500", badgeColor: "bg-primary-50 text-primary-500" },
    ];

    return (
        <div className="space-y-3">
            {/* Mobile: single unified card */}
            <div className="lg:hidden">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-text-tertiary">{t("dashboard.messages.title")}</span>
                        <HintChip text={t("hints.messagesPanel")} />
                    </div>
                    <DayPills days={days} onDaysChange={onDaysChange} />
                </div>

                <Card padding="none">
                    <div className="flex border-b border-border-subtle">
                        {sections.map(({ id, label, icon: Icon, count, activeColor, badgeColor }) => (
                            <button key={id}
                                    onClick={() => { selection(); setSection(id); }}
                                    className={cn(
                                        "flex-1 flex flex-col items-center gap-0.5 px-2 pt-3 pb-2.5 text-[10px] font-semibold transition-colors border-b-2 -mb-px",
                                        section === id ? activeColor : "border-transparent text-text-tertiary",
                                    )}
                            >
                                <Icon className="w-4 h-4 mb-0.5" />
                                <span className="leading-tight text-center">{label}</span>
                                {count !== undefined && count > 0 && (
                                    <span className={cn("px-1.5 py-0.5 rounded-full text-[9px] font-bold mt-0.5",
                                        section === id ? badgeColor : "bg-black/[0.06] dark:bg-white/[0.08] text-text-tertiary"
                                    )}>{count}</span>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="p-4">
                        {section === "handoff"    && renderMsgList("handoff",    handoffItems,    lh, fh, lhNext, handoffScrollRef)}
                        {section === "unanswered" && renderMsgList("unanswered", unansweredItems, lu, fu, luNext, unansweredScrollRef)}
                        {section === "questions"  && renderTopQuestions()}
                    </div>
                </Card>
            </div>

            {/* Desktop: 2-col */}
            <div className="hidden lg:block space-y-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                        <span className="text-xs text-text-tertiary">{t("dashboard.messages.title")}</span>
                        <HintChip text={t("hints.messagesPanel")} />
                    </div>
                    <DayPills days={days} onDaysChange={onDaysChange} />
                </div>
                <div className="grid grid-cols-[1fr_1.4fr] gap-5 items-start">
                    <Card>
                        <CardTitle className="mb-1">{t("dashboard.messages.mostAsked")}</CardTitle>
                        <p className="text-xs text-text-tertiary mb-3">What customers ask most</p>
                        {renderTopQuestions()}
                    </Card>

                    <Card padding="none">
                        <div className="flex border-b border-border-subtle">
                            {sections.slice(0, 2).map(({ id, label, icon: Icon, count, activeColor, badgeColor }) => (
                                <button key={id}
                                        onClick={() => { selection(); setSection(id); }}
                                        className={cn(
                                            "flex-1 flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-semibold transition-colors border-b-2 -mb-px",
                                            section === id || (section === "questions" && id === "handoff") ? activeColor : "border-transparent text-text-tertiary hover:text-text-secondary",
                                        )}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    {label}
                                    {count !== undefined && count > 0 && (
                                        <span className={cn("px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                                            section === id ? badgeColor : "bg-black/[0.06] dark:bg-white/[0.08] text-text-tertiary"
                                        )}>{count}</span>
                                    )}
                                </button>
                            ))}
                        </div>
                        <div className="p-4">
                            {section === "handoff" || section === "questions"
                                ? renderMsgList("handoff", handoffItems, lh, fh, lhNext, handoffScrollRef)
                                : renderMsgList("unanswered", unansweredItems, lu, fu, luNext, unansweredScrollRef)
                            }
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}

function PlatformPanel({ data, isLoading, isFetching }: {
    data: ReturnType<typeof useAnalyticsSummary>["data"];
    isLoading: boolean;
    isFetching: boolean;
}) {
    const { t } = useTranslation();
    const limits = data?.planLimits;

    const platformStats = data ? [
        { label: t("dashboard.platform.totalGroups"),      value: data.totalGroups,      used: data.activeGroups,   max: limits?.maxGroups ?? null,  icon: <Users2 className="w-4 h-4" />,   color: "text-primary-400",  bg: "bg-primary-50 dark:bg-primary-500/15" },
        { label: t("dashboard.platform.activeGroups"),     value: data.activeGroups,     used: data.activeGroups,   max: limits?.maxGroups ?? null,  icon: <Radio className="w-4 h-4" />,    color: "text-success",      bg: "bg-success-light dark:bg-success/15" },
        { label: t("dashboard.platform.totalMembers"),     value: data.totalMembers,     used: null,                max: null,                       icon: <Zap className="w-4 h-4" />,      color: "text-warning",      bg: "bg-warning-light dark:bg-warning/15" },
        { label: t("dashboard.platform.activeDirectives"), value: data.activeDirectives, used: null,                max: null,                       icon: <Scroll className="w-4 h-4" />,   color: "text-info",         bg: "bg-info-light dark:bg-info/15" },
        { label: t("dashboard.platform.registeredBots"),   value: data.registeredBots,   used: data.registeredBots, max: limits?.maxBots ?? null,    icon: <Bot className="w-4 h-4" />,      color: "text-primary-500",  bg: "bg-primary-50 dark:bg-primary-500/15" },
        { label: t("dashboard.platform.assignedBots"),     value: data.assignedBots,     used: data.assignedBots,   max: limits?.maxBots ?? null,    icon: <Network className="w-4 h-4" />,  color: "text-primary-300",  bg: "bg-primary-50/70 dark:bg-primary-500/10" },
    ] : [];

    const atGroupLimit = limits && data ? data.activeGroups >= limits.maxGroups : false;
    const atBotLimit   = limits && data ? data.registeredBots >= limits.maxBots && limits.maxBots > 0 : false;
    const hasCap       = limits ? limits.responseRateCap !== -1 : false;

    return (
        <div className="space-y-4">
            {(atGroupLimit || atBotLimit || hasCap) && data && (
                <div className="space-y-2">
                    {atGroupLimit && (
                        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-warning-light dark:bg-warning/10 border border-warning/25">
                            <div className="flex items-center gap-2.5">
                                <Users2 className="w-4 h-4 text-warning shrink-0" />
                                <p className="text-xs font-medium text-text-primary">
                                    {t("dashboard.platform.groupLimitReached")} <span className="text-text-tertiary">({data.activeGroups}/{limits!.maxGroups})</span>
                                </p>
                            </div>
                            <span className="text-[10px] font-bold text-warning bg-warning/15 px-2 py-0.5 rounded-full shrink-0">Upgrade</span>
                        </div>
                    )}
                    {atBotLimit && (
                        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-warning-light dark:bg-warning/10 border border-warning/25">
                            <div className="flex items-center gap-2.5">
                                <Bot className="w-4 h-4 text-warning shrink-0" />
                                <p className="text-xs font-medium text-text-primary">
                                    {t("dashboard.platform.botLimitReached")} <span className="text-text-tertiary">({data.registeredBots}/{limits!.maxBots})</span>
                                </p>
                            </div>
                            <span className="text-[10px] font-bold text-warning bg-warning/15 px-2 py-0.5 rounded-full shrink-0">Upgrade</span>
                        </div>
                    )}
                    {hasCap && (
                        <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04]">
                            <Zap className="w-4 h-4 text-text-tertiary shrink-0" />
                            <p className="text-xs text-text-secondary">
                                {t("dashboard.platform.responseCapNote", { cap: limits!.responseRateCap })}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {[1,2,3,4,5,6].map(i => (
                        <Card key={i} padding="sm">
                            <div className="w-8 h-8 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] animate-pulse mb-3" />
                            <div className="h-7 w-12 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse mb-1" />
                            <div className="h-2.5 w-20 rounded-full bg-black/[0.04] dark:bg-white/[0.05] animate-pulse mt-0.5" />
                        </Card>
                    ))}
                </div>
            ) : data ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {platformStats.map(({ label, value, used, max, icon, color, bg }) => {
                        const atLimit = max !== null && used !== null && used >= max;
                        return (
                            <Card key={label} padding="sm" onClick={() => {}}>
                                <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-3", bg, color)}>{icon}</div>
                                {isFetching
                                    ? <div className="h-7 w-12 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse mb-1" />
                                    : <div className="text-2xl font-semibold text-text-primary tracking-tight">{value}</div>
                                }
                                <div className="flex items-center justify-between mt-0.5">
                                    <p className="text-[11px] text-text-tertiary uppercase tracking-wider">{label}</p>
                                    {max !== null && (
                                        <span className={cn("text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                                            atLimit
                                                ? "text-warning bg-warning/15"
                                                : "text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06]"
                                        )}>
                                            {used}/{max}
                                        </span>
                                    )}
                                </div>
                                {max !== null && used !== null && (
                                    <div className="h-1 mt-2 rounded-full bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden">
                                        <div className={cn("h-full rounded-full transition-all duration-500",
                                            atLimit ? "bg-warning" : color.replace("text-", "bg-")
                                        )} style={{ width: `${Math.min((used / max) * 100, 100)}%` }} />
                                    </div>
                                )}
                            </Card>
                        );
                    })}
                </div>
            ) : null}
            {data && <MoodChart distribution={data.moodDistribution} loading={isFetching} />}
        </div>
    );
}

type DashTab = "insights" | "platform" | "messages";

function DashboardPage() {
    const { t } = useTranslation();
    const greeting = useGreeting();
    const { user } = useAuth();
    const { impact, selection } = useHaptics();
    const { data, isLoading, isFetching: platformFetching } = useAnalyticsSummary();
    const { data: botsData, isSuccess: botsLoaded } = useBots({ page: 0, size: 50, includeInactive: false });
    const activeBots = botsData?.content ?? [];
    const hasBots = activeBots.length > 0;

    const [activeTab, setActiveTab] = useState<DashTab>("insights");
    const [selectedBotId, setSelectedBotId] = useState<number | null>(() => {
        const stored = sessionStorage.getItem("dashboard_selected_bot");
        return stored ? Number(stored) : null;
    });
    const [days, setDays] = useState<7 | 14 | 30>(7);
    const [showWelcome, setShowWelcome] = useState(() => {
        try { return !localStorage.getItem(WELCOME_KEY); } catch { return false; }
    });

    useEffect(() => {
        if (botsLoaded && !hasBots) setActiveTab("platform");
    }, [botsLoaded, hasBots]);

    const selectedBot = activeBots.find((b) => b.id === selectedBotId) ?? activeBots[0] ?? null;

    const handleTabChange = (tab: DashTab) => { selection(); setActiveTab(tab); };
    const handleBotChange = (id: number) => {
        impact("light");
        setSelectedBotId(id);
        sessionStorage.setItem("dashboard_selected_bot", String(id));
    };
    const dismissWelcome = () => {
        setShowWelcome(false);
        try { localStorage.setItem(WELCOME_KEY, "1"); } catch {}
    };

    // Show setup checklist when user has bots but setup isn't complete
    const showChecklist = botsLoaded && hasBots && selectedBot?.onboardingStatus !== "healthy";

    return (
        <div className="animate-in">
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h1 className="text-xl font-bold text-text-primary font-display">
                        {greeting}, {user?.username ?? "Admin"}
                    </h1>
                    <p className="text-sm text-text-secondary mt-0.5">{t("dashboard.subtitle")}</p>
                </div>
            </div>

            {/* First-visit welcome banner */}
            {showWelcome && !hasBots && (
                <WelcomeBanner onDismiss={dismissWelcome} />
            )}

            {/* Setup checklist — shown until bot is healthy */}
            {showChecklist && (
                <OnboardingChecklist bot={selectedBot} />
            )}

            {/* Bot chips */}
            {hasBots && activeBots.length > 1 && (activeTab === "insights" || activeTab === "messages") && (
                <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1 mb-3 -mx-4 px-4">
                    {activeBots.map((b) => {
                        const isActive = selectedBot?.id === b.id;
                        const dotColor = b.onboardingStatus === "healthy" ? "bg-success"
                            : b.onboardingStatus === "warning" ? "bg-warning"
                                : b.onboardingStatus === "blocked" ? "bg-danger"
                                    : "bg-text-tertiary";
                        return (
                            <button key={b.id} onClick={() => handleBotChange(b.id)}
                                    className={cn(
                                        "flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold shrink-0 transition-all active:scale-95",
                                        isActive ? "bg-primary-500 text-white shadow-sm" : "bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary",
                                    )}
                            >
                                <span className={cn("w-1.5 h-1.5 rounded-full shrink-0", isActive ? "bg-white/70" : dotColor)} />
                                @{b.botUsername}
                            </button>
                        );
                    })}
                </div>
            )}

            {/* Tab strip */}
            <div className="flex items-center gap-2 mb-4">
                <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06]">
                    {hasBots && (
                        <button onClick={() => handleTabChange("insights")}
                                className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                    activeTab === "insights" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary hover:text-text-secondary")}
                        >
                            <BarChart2 className="w-3.5 h-3.5" />
                            {t("dashboard.tabs.insights")}
                        </button>
                    )}
                    {hasBots && (
                        <button onClick={() => handleTabChange("messages")}
                                className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                    activeTab === "messages" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary hover:text-text-secondary")}
                        >
                            <MessagesSquare className="w-3.5 h-3.5" />
                            {t("dashboard.tabs.messages")}
                        </button>
                    )}
                </div>
                <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06]">
                    <button onClick={() => handleTabChange("platform")}
                            className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                activeTab === "platform" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary hover:text-text-secondary")}
                    >
                        <div className="flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5" />
                            {t("dashboard.tabs.platform")}
                        </div>
                        <HintChip text={t("hints.platformPanel")} />
                    </button>
                </div>
            </div>

            {/* Tab content */}
            {activeTab === "insights" && selectedBot ? (
                <BotInsightsPanel bot={selectedBot} days={days} onDaysChange={setDays} />
            ) : activeTab === "messages" && selectedBot ? (
                <MessagesPanel bot={selectedBot} days={days} onDaysChange={setDays} />
            ) : activeTab === "platform" ? (
                <PlatformPanel data={data} isLoading={isLoading} isFetching={platformFetching} />
            ) : (
                <Card>
                    <div className="py-10 text-center">
                        <Bot className="w-10 h-10 text-text-tertiary mx-auto mb-3" />
                        <p className="text-sm font-semibold text-text-primary mb-1">{t("dashboard.noBots")}</p>
                        <p className="text-xs text-text-secondary mb-4">{t("dashboard.noBotsDesc")}</p>
                        <Link to="/bots/new" className="text-xs font-semibold text-primary-500">{t("dashboard.registerBot")}</Link>
                    </div>
                </Card>
            )}
        </div>
    );
}

function useGreeting() {
    const { t } = useTranslation();
    const hour = new Date().getHours();
    if (hour < 12) return t("dashboard.greeting_morning");
    if (hour < 18) return t("dashboard.greeting_afternoon");
    return t("dashboard.greeting_evening");
}