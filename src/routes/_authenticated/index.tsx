import { useState, useRef, useCallback, useEffect } from "react";
import { AltArrowRight, Bolt, Chart, Chart2, ChartSquare, ChatRound, ChatRoundUnread, CheckCircle, ClockCircle, CloseCircle, DangerCircle, DocumentText, ForbiddenCircle, Gallery, Graph, Layers, PhoneCalling, Pulse, Restart, ShieldUser, UserPlusRounded, UsersGroupRounded } from "@solar-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { ErrorState } from "@/components/ui/error-state";
import { Badge } from "@/components/ui/badge";
import { Skeleton, SkeletonStatCard } from "@/components/ui/skeleton";
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer,
} from "recharts";
import { HintChip } from "@/components/ui/hint-chip";
import {
    useAnalyticsSummary, usePlatformAnalytics, useBots,
    useInsightsSummary, useInsightsUnanswered,
    useInsightsTopQuestions, useInsightsHandoff,
    useInsightsSentiment, useTabTransition, useGeminiKeys,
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
                            "px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all active:scale-95 zk-focus-ring",
                            days === d ? "bg-zk-accent text-zk-on-accent" : "bg-black/[0.04] dark:bg-white/[0.06] text-zk-tertiary",
                        )}
                >{d}d</button>
            ))}
        </div>
    );
}

function WelcomeBanner({ onDismiss }: { onDismiss: () => void }) {
    const { t } = useTranslation();
    return (
        <div className="relative flex items-start gap-3 px-4 py-3.5 rounded-2xl bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 mb-4">
            <div className="w-8 h-8 rounded-xl bg-primary-500 flex items-center justify-center shrink-0 mt-0.5">
                <Restart size={16} className="text-white" />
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
                        <AltArrowRight size={12} />
                    </button>
                </Link>
            </div>
            <button
                onClick={onDismiss}
                className="shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-text-tertiary hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors"
            >
                <CloseCircle size={14} />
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
        <Card className="mb-4">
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
                            ? <CheckCircle size={16} className="text-success" />
                            : <CheckCircle size={16} className="text-text-tertiary" />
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
    const { user } = useAuth();
    const { data: summary, isLoading: ls, isFetching: fs } = useInsightsSummary(bot.id, days);
    const { data: sentiment, isLoading: lsen, isFetching: fsen } = useInsightsSentiment(bot.id, 30);

    const numLoading = ls || fs;
    const chartFetch = lsen || fsen;

    const summaryStats = [
        { label: t("dashboard.insights.totalChats"),     value: summary?.totalInteractions ?? 0,    icon: <ChartSquare size={16} />,            color: "text-primary-500", bg: "bg-primary-50 dark:bg-primary-500/15" },
        { label: t("dashboard.insights.notAnswered"),    value: summary?.unansweredCount ?? 0,       icon: <ChatRoundUnread size={16} />, color: "text-warning",    bg: "bg-warning-light dark:bg-warning/15" },
        { label: t("dashboard.insights.needsPerson"),    value: summary?.pendingHandoffCount ?? 0,   icon: <PhoneCalling size={16} />,        color: "text-danger",     bg: "bg-danger-light dark:bg-danger/15" },
        { label: t("dashboard.insights.happyCustomers"), value: summary ? `${summary.positiveRatePct.toFixed(0)}%` : "-", icon: <Chart2 size={16} />, color: "text-success", bg: "bg-success-light dark:bg-success/15" },
    ];

    const COLORS = {
        positive:   "#22c55e",
        neutral:    "#3b82f6",
        negative:   "#f97316",
        frustrated: "#ef4444",
    };

    const SentimentChart = ({ tall }: { tall?: boolean }) => {
        const data = sentiment?.slice(-21) ?? [];

        if (lsen) return (
            <div className={cn("rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse", tall ? "h-56" : "h-36")} />
        );
        if (!data.length) return (
            <p className="text-sm text-text-tertiary text-center py-8">{t("dashboard.noData")}</p>
        );

        const isDark = document.documentElement.classList.contains("dark");

        const chartData = data.map(d => ({
            date: new Date(d.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }).toUpperCase(),
            [t(SENT_LABEL_KEYS.positive)]:   d.positive,
            [t(SENT_LABEL_KEYS.neutral)]:    d.neutral,
            [t(SENT_LABEL_KEYS.negative)]:   d.negative,
            [t(SENT_LABEL_KEYS.frustrated)]: d.frustrated,
        }));

        const series = [
            { key: t(SENT_LABEL_KEYS.positive),   color: COLORS.positive },
            { key: t(SENT_LABEL_KEYS.neutral),     color: COLORS.neutral },
            { key: t(SENT_LABEL_KEYS.negative),    color: COLORS.negative },
            { key: t(SENT_LABEL_KEYS.frustrated),  color: COLORS.frustrated },
        ];

        return (
            <div className={cn("transition-opacity duration-200 w-full", chartFetch && "opacity-50")}>
                <ResponsiveContainer width="100%" height={tall ? 220 : 140}>
                    <AreaChart data={chartData} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                        <defs>
                            {series.map(({ key, color }) => (
                                <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%"  stopColor={color} stopOpacity={0.25} />
                                    <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                                </linearGradient>
                            ))}
                        </defs>
                        <CartesianGrid
                            strokeDasharray="4 5"
                            stroke="currentColor"
                            className="text-black/[0.07] dark:text-white/[0.09]"
                            vertical={false}
                        />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 10, fill: "currentColor", opacity: 0.45 }}
                            tickLine={false}
                            axisLine={false}
                            interval="preserveStartEnd"
                            className="fill-text-tertiary"
                            hide={!tall}
                        />
                        <YAxis
                            tick={{ fontSize: 10, fill: "currentColor", opacity: 0.45 }}
                            tickLine={false}
                            axisLine={false}
                            className="fill-text-tertiary"
                            tickFormatter={(v: number) => v >= 1000 ? `${(v/1000).toFixed(0)}K` : String(v)}
                            width={32}
                        />
                        <Tooltip
                            contentStyle={{
                                borderRadius: "12px",
                                border: isDark ? "1px solid rgba(255,255,255,0.09)" : "1px solid rgba(0,0,0,0.07)",
                                background: isDark ? "rgba(30,30,34,0.97)" : "rgba(255,255,255,0.97)",
                                backdropFilter: "blur(12px)",
                                fontSize: "12px",
                                boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.4)" : "0 4px 20px rgba(0,0,0,0.08)",
                                color: isDark ? "#F2F2F4" : "#1C1917",
                            }}
                            labelStyle={{ fontWeight: 600, marginBottom: 4, color: isDark ? "#F2F2F4" : "#1C1917" }}
                            itemStyle={{ padding: "1px 0" }}
                        />
                        {series.map(({ key, color }) => (
                            <Area
                                key={key}
                                type="monotone"
                                dataKey={key}
                                stroke={color}
                                strokeWidth={2.5}
                                fill={`url(#grad-${key})`}
                                dot={false}
                                activeDot={{ r: 4, strokeWidth: 0 }}
                            />
                        ))}
                    </AreaChart>
                </ResponsiveContainer>

                {/* Legend */}
                <div className="flex gap-3 flex-wrap mt-2">
                    {series.map(({ key, color }) => (
                        <div key={key} className="flex items-center gap-1.5">
                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                            <span className="text-[11px] text-text-tertiary">{key}</span>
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

                {/* Quick nav — Media + Users (super admin only, moved from bottom nav) */}
                {user?.role === "SUPER_ADMIN" && (
                    <div className="grid grid-cols-2 gap-2.5">
                        <Link to="/media">
                            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.07] active:scale-[0.97] transition-all">
                                <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-500/15 flex items-center justify-center shrink-0">
                                    <Gallery size={16} className="text-purple-500" />
                                </div>
                                <span className="text-xs font-medium text-text-primary truncate">{t("nav.media")}</span>
                            </div>
                        </Link>
                        <Link to="/users">
                            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white dark:bg-white/[0.04] border border-black/[0.06] dark:border-white/[0.07] active:scale-[0.97] transition-all">
                                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-500/15 flex items-center justify-center shrink-0">
                                    <ShieldUser size={16} className="text-blue-500" />
                                </div>
                                <span className="text-xs font-medium text-text-primary truncate">{t("nav.users")}</span>
                            </div>
                        </Link>
                    </div>
                )}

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
                <DangerCircle size={16} />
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
                {loadingNext && <div className="flex justify-center py-3"><Restart size={16} className="text-primary-400" /></div>}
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
        { id: "handoff",    label: t("dashboard.insights.needsPerson"), icon: PhoneCalling,       count: handoffTotal,    activeColor: "border-danger text-danger",    badgeColor: "bg-danger/15 text-danger" },
        { id: "unanswered", label: t("dashboard.insights.notAnswered"), icon: ChatRoundUnread, count: unansweredTotal, activeColor: "border-warning text-warning",  badgeColor: "bg-warning/15 text-warning" },
        { id: "questions",  label: t("dashboard.messages.topQuestions"), icon: Chart2,                                     activeColor: "border-primary-400 text-primary-500", badgeColor: "bg-primary-50 text-primary-500" },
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
                                        "flex-1 flex flex-col items-center gap-1 px-2 pt-3 pb-2.5 text-[10px] font-semibold transition-colors border-b-2 -mb-px",
                                        section === id ? activeColor : "border-transparent text-text-tertiary",
                                    )}
                            >
                                <Icon weight={section === id ? "BoldDuotone" : "LineDuotone"} size={16} />
                                <span className="flex items-center gap-1 leading-tight">
                                    {label}
                                    {count !== undefined && count > 0 && (
                                        <span className={cn("px-1 py-0 rounded-full text-[9px] font-bold tabular-nums",
                                            section === id ? badgeColor : "bg-black/[0.06] dark:bg-white/[0.08] text-text-tertiary"
                                        )}>{count > 99 ? "99+" : count}</span>
                                    )}
                                </span>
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
                        <p className="text-xs text-text-tertiary mb-3">{t("dashboard.superAdmin.mostAskedDesc")}</p>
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


// ── Stat-card building blocks (design system §5, §10.2) ─────────────────────
// Icon chips are neutral / accent-tinted by DEFAULT. A card only turns semantic
// (success / warning / danger) when its *value* represents a status.
type StatStatus = "neutral" | "accent" | "success" | "warning" | "danger";

function statChip(status: StatStatus): string {
    switch (status) {
        case "success": return "bg-zk-success-tint text-zk-success";
        case "warning": return "bg-zk-warning-tint text-zk-warning";
        case "danger":  return "bg-zk-danger-tint text-zk-danger";
        case "accent":  return "bg-zk-accent-tint text-zk-accent";
        default:        return "bg-black/[0.05] dark:bg-white/[0.08] text-zk-secondary";
    }
}

const fmtNum = (n: number) => n.toLocaleString();

/** The single loudest metric on the screen when no alert is present (§10.2). */
function HeroStat({ icon, label, value, sub, loading }: {
    icon: React.ReactNode; label: string; value: string | number; sub?: string; loading?: boolean;
}) {
    return (
        <Card className="flex items-center gap-4">
            <div className={cn("w-12 h-12 rounded-zk-md flex items-center justify-center shrink-0", statChip("accent"))}>
                {icon}
            </div>
            <div className="min-w-0">
                {loading
                    ? <Skeleton className="h-8 w-28" />
                    : <div className="text-zk-display text-zk zk-tnum leading-none">{value}</div>}
                <div className="text-zk-body-md text-zk-secondary mt-2 leading-tight">{label}</div>
                {sub && <div className="text-zk-caption text-zk-tertiary mt-0.5 leading-tight">{sub}</div>}
            </div>
        </Card>
    );
}

function StatCard({ icon, label, value, sub, status = "neutral", loading }: {
    icon: React.ReactNode; label: string; value: string | number;
    sub?: string; status?: StatStatus; loading?: boolean;
}) {
    return (
        <Card padding="sm">
            <div className={cn("w-9 h-9 rounded-zk-sm flex items-center justify-center mb-3", statChip(status))}>
                {icon}
            </div>
            {loading
                ? <Skeleton className="h-6 w-14" />
                : <div className="text-zk-title text-zk zk-tnum leading-none">{value}</div>}
            <div className="text-zk-caption text-zk-secondary mt-2 leading-tight">{label}</div>
            {sub && <div className="text-[11px] text-zk-tertiary mt-1 leading-tight">{sub}</div>}
        </Card>
    );
}

/** Actionable alert banner (§10.4). Always carries an inline CTA. */
function AlertRow({ icon, message, variant = "warning", to, cta }: {
    icon: React.ReactNode; message: string; variant?: "warning" | "danger";
    to?: string; cta?: string;
}) {
    const tint = variant === "danger" ? "bg-zk-danger-tint border-zk-danger/25" : "bg-zk-warning-tint border-zk-warning/25";
    const accent = variant === "danger" ? "text-zk-danger" : "text-zk-warning";
    return (
        <div className={cn("flex items-center gap-3 px-4 py-3 rounded-zk-lg border", tint)}>
            <span className={cn("shrink-0", accent)}>{icon}</span>
            <p className="flex-1 min-w-0 text-zk-caption text-zk font-medium leading-snug">{message}</p>
            {to && cta && (
                <Link to={to as any} className={cn("shrink-0 inline-flex items-center gap-1 text-zk-caption font-semibold active:opacity-70 transition-opacity", accent)}>
                    {cta}
                    <AltArrowRight size={14} />
                </Link>
            )}
        </div>
    );
}

function PlanBar({ distribution, emptyLabel }: { distribution: Record<string, number>; emptyLabel: string }) {
    const plans = ["FREE", "PRO", "BUSINESS", "ENTERPRISE"];
    // Stay within the accent family + neutral — plan tiers are categories, not
    // statuses, so we ramp one accent rather than borrowing status colors (§2).
    const colors: Record<string, string> = {
        FREE: "bg-zk-tertiary/40",
        PRO: "bg-zk-accent-400",
        BUSINESS: "bg-zk-accent-500",
        ENTERPRISE: "bg-zk-accent",
    };
    const total = plans.reduce((s, p) => s + (distribution[p] ?? 0), 0);

    if (total === 0) {
        return (
            <div className="space-y-2.5">
                <div className="h-3 rounded-full bg-black/[0.05] dark:bg-white/[0.08]" />
                <p className="text-zk-caption text-zk-tertiary">{emptyLabel}</p>
            </div>
        );
    }

    return (
        <div className="space-y-2.5">
            <div className="flex gap-1 h-3 rounded-full overflow-hidden">
                {plans.map(p => {
                    const pct = ((distribution[p] ?? 0) / total) * 100;
                    return pct > 0 ? (
                        <div key={p} className={cn("h-full transition-all", colors[p])} style={{ width: `${pct}%` }} />
                    ) : null;
                })}
            </div>
            <div className="flex gap-3 flex-wrap">
                {plans.map(p => (
                    <div key={p} className="flex items-center gap-1.5">
                        <div className={cn("w-2 h-2 rounded-full", colors[p])} />
                        <span className="text-[11px] font-medium text-zk-secondary zk-tnum">{p} <span className="text-zk-tertiary font-normal">{distribution[p] ?? 0}</span></span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function IntentBar({ distribution }: { distribution: Record<string, number> }) {
    const { t } = useTranslation();
    const keys = ["QUESTION", "BUY_INTENT", "COMPLAINT", "CHIT_CHAT", "OTHER"];
    const labels: Record<string, string> = {
        QUESTION: t("dashboard.superAdmin.intentQuestion"), BUY_INTENT: t("dashboard.superAdmin.intentBuy"), COMPLAINT: t("dashboard.superAdmin.intentComplaint"),
        CHIT_CHAT: t("dashboard.superAdmin.intentChitChat"), OTHER: t("dashboard.superAdmin.intentOther"),
    };
    // Intent carries status meaning (a complaint is bad, a buy-intent is good),
    // so semantic colors are legitimate here; chit-chat / other stay neutral.
    const colors: Record<string, string> = {
        QUESTION: "bg-zk-accent-400", BUY_INTENT: "bg-zk-success",
        COMPLAINT: "bg-zk-danger", CHIT_CHAT: "bg-zk-warning", OTHER: "bg-zk-tertiary/40",
    };
    const total = keys.reduce((s, k) => s + (distribution[k] ?? 0), 0) || 1;
    const present = keys.filter(k => (distribution[k] ?? 0) > 0);
    return (
        <div className="space-y-2">
            <div className="flex gap-1 h-2.5 rounded-full overflow-hidden">
                {present.map(k => (
                    <div key={k} className={cn("h-full", colors[k])} style={{ width: `${((distribution[k] ?? 0) / total) * 100}%` }} />
                ))}
            </div>
            <div className="flex gap-3 flex-wrap">
                {present.map(k => (
                    <div key={k} className="flex items-center gap-1.5">
                        <div className={cn("w-2 h-2 rounded-full shrink-0", colors[k])} />
                        <span className="text-[11px] text-zk-tertiary">{labels[k] ?? k} <span className="font-medium text-zk zk-tnum">{distribution[k]}</span></span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function SuperAdminDashboard() {
    const { t } = useTranslation();
    const { impact } = useHaptics();
    const { data, isLoading, isFetching, isError, refetch } = usePlatformAnalytics();
    const { data: geminiKeys = [] } = useGeminiKeys();
    const view = t("dashboard.superAdmin.view");

    if (isLoading) return (
        <div className="space-y-6">
            <div className="zk-card p-4 flex items-center gap-4">
                <Skeleton className="w-12 h-12 rounded-zk-md" />
                <div className="flex-1 space-y-2">
                    <Skeleton className="h-8 w-28" />
                    <Skeleton className="h-3 w-24" />
                </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
                {[1, 2, 3].map(i => <SkeletonStatCard key={i} />)}
            </div>
            <Skeleton className="h-28 w-full rounded-zk-lg" />
        </div>
    );

    if (isError && !data) return <ErrorState onRetry={() => refetch()} retrying={isFetching} />;
    if (!data) return null;

    const isRefreshing = isFetching && !isLoading;

    // §10.4 — a low-rate alert is only real once a baseline of activity exists.
    // On a fresh platform 0.0% is a false alarm, so it never fires below 20 msgs.
    const hasBaseline = data.totalInteractions7d >= 20;
    const lowRate = hasBaseline && data.answeredRatePct7d < 70;
    const hasAlerts = data.blockedGroups > 0 || data.blockedBots > 0 || data.expiringNext7d > 0 || lowRate;

    const arStatus: StatStatus = !hasBaseline ? "neutral" : data.answeredRatePct7d >= 70 ? "success" : "warning";
    const arValue = data.totalInteractions7d === 0 ? "—" : `${data.answeredRatePct7d.toFixed(1)}%`;

    return (
        <div className={cn("space-y-6", isRefreshing && "opacity-80 transition-opacity")}>

            {/* Alerts — the loudest element when one exists (§10.2). Each carries a CTA. */}
            {hasAlerts && (
                <div className="space-y-2">
                    {data.blockedGroups > 0 && (
                        <AlertRow icon={<ForbiddenCircle size={18} />} variant="danger" to="/users" cta={view}
                                  message={t("dashboard.superAdmin.alertBlockedGroups", { n: data.blockedGroups })} />
                    )}
                    {data.blockedBots > 0 && (
                        <AlertRow icon={<ForbiddenCircle size={18} />} variant="danger" to="/users" cta={view}
                                  message={t("dashboard.superAdmin.alertBlockedBots", { n: data.blockedBots })} />
                    )}
                    {data.expiringNext7d > 0 && (
                        <AlertRow icon={<ClockCircle size={18} />} variant="warning" to="/users" cta={view}
                                  message={t("dashboard.superAdmin.alertExpiring", { n: data.expiringNext7d })} />
                    )}
                    {lowRate && (
                        <AlertRow icon={<Chart size={18} />} variant="warning" to="/users" cta={view}
                                  message={t("dashboard.superAdmin.alertLowRate", { rate: data.answeredRatePct7d.toFixed(1) })} />
                    )}
                </div>
            )}

            {/* Primary metrics — one hero entry point, then supporting figures (§10.2) */}
            <div>
                <SectionHeader title={t("dashboard.superAdmin.userGrowth")} />
                <div className="space-y-2.5">
                    <HeroStat icon={<UserPlusRounded size={24} />} label={t("dashboard.superAdmin.totalOwners")}
                              value={fmtNum(data.totalOwners)} sub={t("dashboard.superAdmin.subLast7d", { n: data.newOwnersLast7d })} />
                    <div className="grid grid-cols-3 gap-2.5">
                        <StatCard icon={<ChartSquare size={18} />} label={t("dashboard.superAdmin.newOwners30d")}
                                  value={fmtNum(data.newOwnersLast30d)} sub={`${data.telegramLoginCount} Telegram`} />
                        <StatCard icon={<UsersGroupRounded size={18} />} label={t("dashboard.superAdmin.activeGroups")}
                                  value={`${data.activeGroups} / ${data.totalGroups}`} sub={t("dashboard.superAdmin.subLast7d", { n: data.groupsAddedLast7d })} />
                        <StatCard icon={<Pulse size={18} />} label={t("dashboard.superAdmin.activeToday")}
                                  value={fmtNum(data.groupsLastActiveLast24h)} sub={t("dashboard.superAdmin.activeWeekSub", { n: data.groupsLastActiveLast7d })} />
                    </div>
                </div>
            </div>

            {/* Subscription distribution — data made actionable: the card opens Plans (§10.8) */}
            <div>
                <SectionHeader
                    title={t("dashboard.superAdmin.subscriptions")}
                    action={
                        <Link to="/plans" className="inline-flex items-center gap-1 text-zk-accent font-semibold active:opacity-70 transition-opacity">
                            {view}
                            <AltArrowRight size={14} />
                        </Link>
                    }
                />
                <Link to="/plans" className="block">
                    <Card hoverable onClick={() => impact("light")}>
                        <div className="flex items-center justify-between gap-3 mb-3">
                            <p className="text-zk-body-md text-zk">{t("dashboard.superAdmin.planDistribution")}</p>
                            {data.expiringNext7d > 0 && (
                                <Badge variant="warning" dot className="shrink-0">
                                    {t("dashboard.superAdmin.expiringBadge", { n: data.expiringNext7d })}
                                </Badge>
                            )}
                        </div>
                        <PlanBar distribution={data.planDistribution} emptyLabel={t("dashboard.superAdmin.planDistributionEmpty")} />
                    </Card>
                </Link>
            </div>

            {/* Bot health */}
            <div>
                <SectionHeader title={t("dashboard.superAdmin.botHealth")} />
                <Card>
                    <div className="flex items-center justify-between gap-3 mb-4">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className={cn("w-9 h-9 rounded-zk-sm flex items-center justify-center shrink-0", statChip("accent"))}>
                                <Restart size={18} weight="BoldDuotone" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-zk-body-md text-zk zk-tnum">{data.totalRegisteredBots} <span className="font-normal text-zk-tertiary">bot</span></p>
                                <p className="text-zk-caption text-zk-tertiary truncate">{t("dashboard.superAdmin.botsInfo", { assigned: data.assignedBots, added: data.botsAddedLast7d })}</p>
                            </div>
                        </div>
                        {data.blockedBots > 0 && (
                            <Badge variant="danger" dot className="shrink-0">{t("dashboard.superAdmin.blockedBadge", { n: data.blockedBots })}</Badge>
                        )}
                    </div>
                    {data.totalRegisteredBots === 0 ? (
                        <>
                            <div className="h-2 rounded-full bg-black/[0.05] dark:bg-white/[0.08] mb-3" />
                            <p className="text-zk-caption text-zk-tertiary">{t("dashboard.superAdmin.noBotsRegistered")}</p>
                        </>
                    ) : (
                        <>
                            <div className="flex gap-1 h-2 rounded-full overflow-hidden mb-3">
                                {data.healthyBots > 0 && (
                                    <div className="bg-zk-success rounded-full" style={{ width: `${(data.healthyBots / data.totalRegisteredBots) * 100}%` }} />
                                )}
                                {data.warningBots > 0 && (
                                    <div className="bg-zk-warning rounded-full" style={{ width: `${(data.warningBots / data.totalRegisteredBots) * 100}%` }} />
                                )}
                                {data.blockedBots > 0 && (
                                    <div className="bg-zk-danger rounded-full" style={{ width: `${(data.blockedBots / data.totalRegisteredBots) * 100}%` }} />
                                )}
                            </div>
                            <div className="flex gap-4">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-zk-success" />
                                    <span className="text-[11px] text-zk-tertiary">{t("dashboard.superAdmin.healthy")} <span className="font-semibold text-zk zk-tnum">{data.healthyBots}</span></span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-zk-warning" />
                                    <span className="text-[11px] text-zk-tertiary">{t("dashboard.superAdmin.warning")} <span className="font-semibold text-zk zk-tnum">{data.warningBots}</span></span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-zk-danger" />
                                    <span className="text-[11px] text-zk-tertiary">{t("dashboard.superAdmin.blocked")} <span className="font-semibold text-zk zk-tnum">{data.blockedBots}</span></span>
                                </div>
                            </div>
                        </>
                    )}
                </Card>
            </div>

            {/* Interaction stats */}
            <div>
                <SectionHeader title={t("dashboard.superAdmin.interactions7d")} />
                <div className="grid grid-cols-2 gap-2.5 mb-2.5">
                    <StatCard icon={<ChatRound size={18} />} label={t("dashboard.superAdmin.totalInteractions")}
                              value={fmtNum(data.totalInteractions7d)} />
                    <StatCard icon={<Chart2 size={18} />} label={t("dashboard.superAdmin.answeredRate")}
                              value={arValue} status={arStatus}
                              sub={data.totalInteractions7d > 0
                                  ? t("dashboard.superAdmin.handoffSub", { rate: data.handoffRatePct7d.toFixed(1) })
                                  : t("dashboard.superAdmin.noActivityYet")} />
                </div>
                {Object.keys(data.intentDistribution7d).length > 0 && (
                    <Card>
                        <p className="text-zk-caption text-zk-secondary mb-3">{t("dashboard.superAdmin.intentBreakdown")}</p>
                        <IntentBar distribution={data.intentDistribution7d} />
                    </Card>
                )}
            </div>

            {/* Top owners */}
            {data.topOwners.length > 0 && (
                <div>
                    <SectionHeader
                        title={t("dashboard.superAdmin.topOwners")}
                        action={
                            <Link to="/users" className="inline-flex items-center gap-1 text-zk-accent font-semibold active:opacity-70 transition-opacity">
                                {t("common.seeAll")}
                                <AltArrowRight size={14} />
                            </Link>
                        }
                    />
                    <div className="flex gap-3 overflow-x-auto scrollbar-none -mx-4 px-4 pb-1">
                        {data.topOwners.map((owner, i) => (
                            <div key={owner.ownerId}
                                 className="flex flex-col gap-2 p-3.5 rounded-zk-lg bg-zk-elevated border border-zk-border shrink-0 w-36"
                            >
                                <div className="flex items-center justify-between">
                                    <div className={cn("w-9 h-9 rounded-zk-sm flex items-center justify-center text-zk-body-md font-bold shrink-0", statChip("accent"))}>
                                        {owner.displayName?.charAt(0).toUpperCase() ?? "?"}
                                    </div>
                                    <span className="text-[10px] font-bold text-zk-tertiary bg-black/[0.05] dark:bg-white/[0.08] px-1.5 py-0.5 rounded-full zk-tnum">
                                        #{i + 1}
                                    </span>
                                </div>
                                <div className="min-w-0">
                                    <p className="text-zk-caption font-semibold text-zk truncate">{owner.displayName}</p>
                                    <p className="text-[10px] text-zk-tertiary mt-0.5 zk-tnum">
                                        {owner.groupCount} {t("dashboard.superAdmin.groups")}
                                    </p>
                                    <p className="text-[10px] text-zk-tertiary zk-tnum">
                                        {owner.memberCount} {t("dashboard.superAdmin.members")}
                                    </p>
                                </div>
                                {owner.lastActivity && (
                                    <p className="text-[9px] text-zk-tertiary/70">
                                        {new Date(owner.lastActivity).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* API Monitor summary — slim card linking to dedicated page */}
            {geminiKeys.length > 0 && (
                <div>
                    <SectionHeader
                        title={t("dashboard.superAdmin.geminiKeys")}
                        action={
                            <Link to={"/api-monitor" as any} className="inline-flex items-center gap-1 text-zk-accent font-semibold active:opacity-70 transition-opacity">
                                {t("dashboard.superAdmin.viewApiMonitor")}
                                <AltArrowRight size={14} />
                            </Link>
                        }
                    />
                    <Card padding="none">
                        <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                            {geminiKeys.map((key) => {
                                const statusLabel = key.backingOff ? "cooldown"
                                    : key.rpm >= key.rpmLimit ? "limited"
                                        : key.rpm >= key.rpmLimit * 0.8 ? "near"
                                            : "active";
                                const dotColor = {
                                    active:   "bg-zk-success",
                                    near:     "bg-zk-warning",
                                    limited:  "bg-zk-danger",
                                    cooldown: "bg-zk-warning",
                                }[statusLabel];
                                const barColor = dotColor;
                                const rpmPct = key.rpmLimit > 0 ? Math.min(100, (key.rpm / key.rpmLimit) * 100) : 0;

                                return (
                                    <Link key={key.keyHash} to={"/api-monitor" as any} className="block px-4 py-3 active:bg-black/[0.03] dark:active:bg-white/[0.04] transition-colors">
                                        <div className="flex items-center gap-2.5 mb-2">
                                            <div className={`w-2 h-2 rounded-full shrink-0 ${dotColor} ${statusLabel === "active" ? "animate-pulse" : ""}`} />
                                            <span className="text-xs font-mono font-semibold text-zk flex-1 truncate">{key.keyHash}</span>
                                            {(key.totalCostUsd24h ?? 0) > 0 && (
                                                <span className="text-[11px] font-bold text-zk-accent zk-tnum shrink-0">
                                                    ${(key.totalCostUsd24h ?? 0).toFixed(3)}
                                                </span>
                                            )}
                                            <AltArrowRight size={12} className="text-zk-tertiary shrink-0" />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-1 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-700 ${barColor}`}
                                                    style={{ width: `${rpmPct}%` }}
                                                />
                                            </div>
                                            <span className="text-[10px] text-zk-tertiary zk-tnum shrink-0">
                                                {key.rpm}/{key.rpmLimit} RPM
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </Card>
                </div>
            )}

            {/* Quick nav to Media */}
            <Link to="/media" className="block">
                <Card hoverable onClick={() => impact("light")} className="flex items-center gap-3">
                    <div className={cn("w-9 h-9 rounded-zk-sm flex items-center justify-center shrink-0", statChip("accent"))}>
                        <Gallery size={18} weight="BoldDuotone" />
                    </div>
                    <span className="text-zk-body-md text-zk flex-1">{t("nav.media")}</span>
                    <AltArrowRight size={18} className="text-zk-tertiary shrink-0" />
                </Card>
            </Link>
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
        { label: t("dashboard.platform.totalGroups"),      value: data.totalGroups,      used: data.activeGroups,   max: limits?.maxGroups ?? null,  icon: <UsersGroupRounded size={16} />,   color: "text-primary-400",  bg: "bg-primary-50 dark:bg-primary-500/15" },
        { label: t("dashboard.platform.activeGroups"),     value: data.activeGroups,     used: data.activeGroups,   max: limits?.maxGroups ?? null,  icon: <Pulse size={16} />,    color: "text-success",      bg: "bg-success-light dark:bg-success/15" },
        { label: t("dashboard.platform.totalMembers"),     value: data.totalMembers,     used: null,                max: null,                       icon: <Bolt size={16} />,      color: "text-warning",      bg: "bg-warning-light dark:bg-warning/15" },
        { label: t("dashboard.platform.activeDirectives"), value: data.activeDirectives, used: null,                max: null,                       icon: <DocumentText size={16} />,   color: "text-info",         bg: "bg-info-light dark:bg-info/15" },
        { label: t("dashboard.platform.registeredBots"),   value: data.registeredBots,   used: data.registeredBots, max: limits?.maxBots ?? null,    icon: <Restart size={16} />,      color: "text-primary-500",  bg: "bg-primary-50 dark:bg-primary-500/15" },
        { label: t("dashboard.platform.assignedBots"),     value: data.assignedBots,     used: data.assignedBots,   max: limits?.maxBots ?? null,    icon: <Graph size={16} />,  color: "text-primary-300",  bg: "bg-primary-50/70 dark:bg-primary-500/10" },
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
                                <UsersGroupRounded size={16} className="text-warning" />
                                <p className="text-xs font-medium text-text-primary">
                                    {t("dashboard.platform.groupLimitReached")} <span className="text-text-tertiary">({data.activeGroups}/{limits!.maxGroups})</span>
                                </p>
                            </div>
                            <span className="text-[10px] font-bold text-warning bg-warning/15 px-2 py-0.5 rounded-full shrink-0">{t("dashboard.platform.upgrade")}</span>
                        </div>
                    )}
                    {atBotLimit && (
                        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-warning-light dark:bg-warning/10 border border-warning/25">
                            <div className="flex items-center gap-2.5">
                                <Restart size={16} className="text-warning" />
                                <p className="text-xs font-medium text-text-primary">
                                    {t("dashboard.platform.botLimitReached")} <span className="text-text-tertiary">({data.registeredBots}/{limits!.maxBots})</span>
                                </p>
                            </div>
                            <span className="text-[10px] font-bold text-warning bg-warning/15 px-2 py-0.5 rounded-full shrink-0">{t("dashboard.platform.upgrade")}</span>
                        </div>
                    )}
                    {hasCap && (
                        <div className="flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04]">
                            <Bolt size={16} className="text-text-tertiary" />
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
        </div>
    );
}

type DashTab = "insights" | "platform" | "messages";

function DashboardPage() {
    const { t } = useTranslation();
    const greeting = useGreeting();
    const displayName = useDisplayName();
    const greetingLine = displayName ? `${greeting}, ${displayName}` : greeting;
    const { user } = useAuth();
    const { impact, selection } = useHaptics();
    const queryClient = useQueryClient();
    // Manual refresh re-fetches whatever the active view has mounted (§10.10).
    const handleRefresh = () => queryClient.invalidateQueries();
    const enterClass = useTabTransition(0);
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

    // SUPER_ADMIN sees platform dashboard
    if (user?.role === "SUPER_ADMIN") {
        return (
            <PullToRefresh onRefresh={handleRefresh}>
            <div className={enterClass}>
                <div className="mb-6">
                    <h1 className="text-zk-title text-zk font-display">{greetingLine}</h1>
                    <p className="text-zk-body-md text-zk-secondary mt-1">{t("dashboard.superAdmin.subtitle")}</p>
                </div>
                <SuperAdminDashboard />
            </div>
            </PullToRefresh>
        );
    }

    return (
        <PullToRefresh onRefresh={handleRefresh}>
        <div className={enterClass}>
            <div className="flex items-start justify-between mb-4">
                <div>
                    <h1 className="text-zk-title text-zk font-display">{greetingLine}</h1>
                    <p className="text-zk-body-md text-zk-secondary mt-1">{t("dashboard.subtitle")}</p>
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
                            <Chart2 size={14} weight={activeTab === "insights" ? "BoldDuotone" : "LineDuotone"} />
                            {t("dashboard.tabs.insights")}
                        </button>
                    )}
                    {hasBots && (
                        <button onClick={() => handleTabChange("messages")}
                                className={cn("flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                    activeTab === "messages" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary hover:text-text-secondary")}
                        >
                            <ChatRound size={14} weight={activeTab === "messages" ? "BoldDuotone" : "LineDuotone"} />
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
                            <Layers size={14} weight={activeTab === "platform" ? "BoldDuotone" : "LineDuotone"} />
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
                        <Restart size={40} className="text-text-tertiary" />
                        <p className="text-sm font-semibold text-text-primary mb-1">{t("dashboard.noBots")}</p>
                        <p className="text-xs text-text-secondary mb-4">{t("dashboard.noBotsDesc")}</p>
                        <Link to="/bots/new" className="text-xs font-semibold text-primary-500">{t("dashboard.registerBot")}</Link>
                    </div>
                </Card>
            )}
        </div>
        </PullToRefresh>
    );
}

/** Time-of-day greeting computed from the device clock. */
function useGreeting() {
    const { t } = useTranslation();
    const hour = new Date().getHours();
    if (hour < 12) return t("dashboard.greeting_morning");
    if (hour < 18) return t("dashboard.greeting_afternoon");
    return t("dashboard.greeting_evening");
}

/**
 * The user's real name for the greeting — Telegram identity first (from initData),
 * never a system handle like "admin". Returns null so the greeting degrades to a
 * clean name-less line when no real name is available.
 */
function useDisplayName(): string | null {
    const { user } = useAuth();
    const tgFirstName = window.Telegram?.WebApp?.initDataUnsafe?.user?.first_name?.trim();
    return user?.telegramName?.trim() || tgFirstName || null;
}