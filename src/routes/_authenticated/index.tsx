import { useState, useRef, useCallback, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
    Users2, Zap, Bot, Scroll, Radio, Network, ArrowRight,
    Moon, TrendingUp, MessageCircleQuestion, PhoneForwarded, BarChart2,
    AlertCircle, ChevronDown, Layers, Loader2, MessagesSquare,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { SkeletonStatCard } from "@/components/ui/skeleton";
import { StatCard, MoodChart } from "@/components/dashboard";
import {
    useAnalyticsSummary, useBots,
    useInsightsSummary, useInsightsUnanswered,
    useInsightsTopQuestions, useInsightsHandoff,
    useInsightsSentiment,
} from "@/hooks";
import { useAuth } from "@/lib/auth";
import { useHaptics } from "@/hooks/use-haptics.ts";
import { cn } from "@/lib/utils";
import type { RegisteredBot } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/")({
    component: DashboardPage,
});

const SENT_COLORS = {
    positive:   "bg-success",
    neutral:    "bg-info",
    negative:   "bg-warning",
    frustrated: "bg-danger",
} as const;
type SentKey = keyof typeof SENT_COLORS;
const SENT_STACKED: SentKey[] = ["frustrated", "negative", "neutral", "positive"];
const SENT_LEGEND:  SentKey[] = ["positive", "neutral", "negative", "frustrated"];
const SENT_LABELS:  Record<SentKey, string> = {
    positive: "Positive", neutral: "Neutral", negative: "Negative", frustrated: "Frustrated",
};

function StatValue({ value, loading, className }: { value: string | number; loading: boolean; className?: string }) {
    if (loading) return <div className={cn("h-6 w-12 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse", className)} />;
    return <span className={className}>{value}</span>;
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
                isHandoff
                    ? "bg-danger-light dark:bg-danger/10"
                    : "bg-black/[0.025] dark:bg-white/[0.04]",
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
                <button
                    onClick={handleOpen}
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
    const { impact, selection } = useHaptics();
    const [insightTab, setInsightTab] = useState<"overview" | "messages">("overview");
    const [msgTab, setMsgTab] = useState<"handoff" | "unanswered">("handoff");
    const unansweredScrollRef = useRef<HTMLDivElement>(null);
    const handoffScrollRef    = useRef<HTMLDivElement>(null);

    const { data: summary, isLoading: ls, isFetching: fs } = useInsightsSummary(bot.id, days);
    const { data: unansweredData, isLoading: lu, isFetching: fu, isFetchingNextPage: luNext, hasNextPage: luHasNext, fetchNextPage: luFetch } = useInsightsUnanswered(bot.id, days);
    const { data: topQuestions, isLoading: lt, isFetching: ft } = useInsightsTopQuestions(bot.id, days);
    const { data: handoffData, isLoading: lh, isFetching: fh, isFetchingNextPage: lhNext, hasNextPage: lhHasNext, fetchNextPage: lhFetch } = useInsightsHandoff(bot.id, days);
    const { data: sentiment, isLoading: lsen, isFetching: fsen } = useInsightsSentiment(bot.id, 30);

    const unansweredItems = unansweredData?.pages.flatMap((p) => p.content) ?? [];
    const handoffItems    = handoffData?.pages.flatMap((p) => p.content) ?? [];
    const unansweredTotal = unansweredData?.pages[0]?.totalElements ?? 0;
    const handoffTotal    = handoffData?.pages[0]?.totalElements ?? 0;
    const numLoading  = ls || fs;
    const chartFetch  = lsen || fsen;
    const topFetch    = lt || ft;

    const sentimentMax = sentiment?.length
        ? Math.max(...sentiment.map((d) => d.positive + d.neutral + d.negative + d.frustrated), 1)
        : 1;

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

    const renderMessageList = (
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
                <span>{variant === "unanswered" ? "All messages were answered" : "No escalations - great job!"}</span>
            </div>
        );
        return (
            <div ref={scrollRef} className={cn("overflow-y-auto scrollbar-none max-h-[60vh] space-y-2 rounded-2xl overflow-hidden transition-opacity duration-200", fetching && "opacity-60")}>
                {items.map((msg) => (
                    <MessageRow
                        key={msg.id}
                        userName={msg.userName}
                        messageText={msg.messageText}
                        occurredAt={msg.occurredAt}
                        messageLink={msg.messageLink}
                        variant={variant}
                        onTap={() => impact("light")}
                    />
                ))}
                {loadingNext && (
                    <div className="flex justify-center py-3">
                        <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
                    </div>
                )}
            </div>
        );
    };

    const summaryStats = [
        { label: "Total chats",    value: summary?.totalInteractions ?? 0,    icon: <TrendingUp className="w-4 h-4" />,            color: "text-primary-500", bg: "bg-primary-50 dark:bg-primary-500/15" },
        { label: "Not answered",   value: summary?.unansweredCount ?? 0,       icon: <MessageCircleQuestion className="w-4 h-4" />, color: "text-warning",    bg: "bg-warning-light dark:bg-warning/15" },
        { label: "Needs a person", value: summary?.pendingHandoffCount ?? 0,   icon: <PhoneForwarded className="w-4 h-4" />,        color: "text-danger",     bg: "bg-danger-light dark:bg-danger/15" },
        { label: "Happy customers",value: summary ? `${summary.positiveRatePct.toFixed(0)}%` : "-", icon: <BarChart2 className="w-4 h-4" />, color: "text-success", bg: "bg-success-light dark:bg-success/15" },
    ];

    const MsgTabBar = ({ scrollRefs }: { scrollRefs: { unanswered: React.RefObject<HTMLDivElement | null>; handoff: React.RefObject<HTMLDivElement | null> } }) => (
        <div className="flex border-b border-border-subtle mb-4">
            {([
                { id: "handoff" as const, label: "Needs a person", icon: PhoneForwarded, count: handoffTotal, activeColor: "border-danger text-danger", badgeColor: "bg-danger/15 text-danger" },
                { id: "unanswered" as const, label: "Not answered", icon: MessageCircleQuestion, count: unansweredTotal, activeColor: "border-warning text-warning", badgeColor: "bg-warning/15 text-warning" },
            ]).map(({ id, label, icon: Icon, count, activeColor, badgeColor }) => (
                <button
                    key={id}
                    onClick={() => {
                        selection();
                        setMsgTab(id);
                        const ref = id === "unanswered" ? scrollRefs.unanswered : scrollRefs.handoff;
                        setTimeout(() => ref.current?.scrollTo({ top: 0, behavior: "instant" }), 0);
                    }}
                    className={cn(
                        "flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold transition-colors border-b-2 -mb-px",
                        msgTab === id ? activeColor : "border-transparent text-text-tertiary hover:text-text-secondary",
                    )}
                >
                    <Icon className="w-3.5 h-3.5" />
                    {label}
                    {count > 0 && (
                        <span className={cn("px-1.5 py-0.5 rounded-full text-[10px] font-bold",
                            msgTab === id ? badgeColor : "bg-black/[0.06] dark:bg-white/[0.08] text-text-tertiary"
                        )}>{count}</span>
                    )}
                </button>
            ))}
        </div>
    );

    const OverviewContent = () => (
        <div className="space-y-4">
            {/* Sentiment */}
            <Card>
                <CardTitle className="mb-1">Customer mood - last 30 days</CardTitle>
                <p className="text-xs text-text-tertiary mb-3">How customers felt when talking to your bot</p>
                {lsen
                    ? <div className="h-24 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
                    : sentiment && sentiment.length > 0 ? (
                        <div className="space-y-2">
                            <div className={cn("flex items-end gap-0.5 h-24 transition-opacity duration-200", chartFetch && "opacity-50")}>
                                {sentiment.slice(-21).map((day) => (
                                    <div key={day.date} className="flex-1 flex flex-col justify-end gap-0.5">
                                        {SENT_STACKED.map((k) => day[k] > 0 && (
                                            <div key={k} className={cn("w-full rounded-sm", SENT_COLORS[k])}
                                                 style={{ height: `${(day[k] / sentimentMax) * 100}%`, minHeight: 2 }} />
                                        ))}
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-3 flex-wrap">
                                {SENT_LEGEND.map((k) => (
                                    <div key={k} className="flex items-center gap-1">
                                        <div className={cn("w-1.5 h-1.5 rounded-full", SENT_COLORS[k])} />
                                        <span className="text-[10px] text-text-tertiary">{SENT_LABELS[k]}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : <p className="text-sm text-text-tertiary text-center py-6">No data yet</p>
                }
            </Card>

            {/* Top questions */}
            <Card>
                <CardTitle className="mb-1">Most asked questions</CardTitle>
                <p className="text-xs text-text-tertiary mb-3">Questions customers ask your bot most often</p>
                {lt
                    ? <div className="space-y-2">{[1,2,3].map(i => <div key={i} className="h-6 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />)}</div>
                    : topQuestions && topQuestions.length > 0 ? (
                        <div className="space-y-2.5">
                            {topQuestions.map((q, i) => {
                                const maxCount = topQuestions[0]?.count ?? 1;
                                return (
                                    <div key={i} className="space-y-1">
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-xs text-text-secondary truncate flex-1">{q.messageText}</span>
                                            <StatValue value={`${q.count}?`} loading={topFetch} className="text-[11px] font-semibold text-text-tertiary shrink-0" />
                                        </div>
                                        <div className="h-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden">
                                            <div className="h-full bg-primary-400 rounded-full transition-all duration-500"
                                                 style={{ width: `${(q.count / maxCount) * 100}%` }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : <p className="text-sm text-text-tertiary text-center py-6">No data yet</p>
                }
            </Card>
        </div>
    );

    const MessagesContent = () => (
        <Card padding="none">
            <MsgTabBar scrollRefs={{ unanswered: unansweredScrollRef, handoff: handoffScrollRef }} />
            <div className="p-4">
                {renderMessageList(
                    msgTab,
                    msgTab === "unanswered" ? unansweredItems : handoffItems,
                    msgTab === "unanswered" ? lu : lh,
                    msgTab === "unanswered" ? fu : fh,
                    msgTab === "unanswered" ? luNext : lhNext,
                    msgTab === "unanswered" ? unansweredScrollRef : handoffScrollRef,
                )}
            </div>
        </Card>
    );

    return (
        <div className="space-y-4">
            {/* Time range */}
            <div className="flex items-center gap-2">
                <span className="text-xs text-text-tertiary">Show data from last</span>
                {([7, 14, 30] as const).map((d) => (
                    <button key={d}
                            onClick={() => { impact("light"); onDaysChange(d); }}
                            className={cn(
                                "px-3 py-1 rounded-full text-xs font-semibold transition-all active:scale-95",
                                days === d ? "bg-primary-500 text-white" : "bg-black/[0.04] dark:bg-white/[0.06] text-text-tertiary hover:text-text-secondary",
                            )}
                    >{d} days</button>
                ))}
            </div>

            {/* Summary stat cards */}
            <div className="grid grid-cols-2 gap-3">
                {summaryStats.map(({ label, value, icon, color, bg }) => (
                    <Card key={label} padding="sm" className="active:scale-[0.97] transition-transform">
                        <div className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-2", bg, color)}>{icon}</div>
                        <StatValue value={value} loading={numLoading} className="text-xl font-bold text-text-primary block" />
                        <div className="text-[11px] text-text-secondary mt-0.5">{label}</div>
                    </Card>
                ))}
            </div>

            {/* ?? Mobile: Overview / Messages tab strip ?? */}
            <div className="lg:hidden">
                <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-4">
                    <button
                        onClick={() => { selection(); setInsightTab("overview"); }}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-all duration-200",
                            insightTab === "overview" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary",
                        )}
                    >
                        <BarChart2 className="w-3.5 h-3.5" />
                        Overview
                    </button>
                    <button
                        onClick={() => { selection(); setInsightTab("messages"); }}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full text-xs font-semibold transition-all duration-200",
                            insightTab === "messages" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary",
                        )}
                    >
                        <MessagesSquare className="w-3.5 h-3.5" />
                        Messages
                        {(handoffTotal + unansweredTotal) > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-black/[0.06] dark:bg-white/[0.08] text-text-tertiary">
                {handoffTotal + unansweredTotal}
              </span>
                        )}
                    </button>
                </div>

                {insightTab === "overview" ? <OverviewContent /> : <MessagesContent />}
            </div>

            {/* ?? Desktop: 3-col grid ?? */}
            <div className="hidden lg:grid lg:grid-cols-[1fr_1fr_1.3fr] lg:gap-4">
                {/* Col 1: Sentiment */}
                <Card>
                    <CardTitle className="mb-1">Customer mood</CardTitle>
                    <p className="text-xs text-text-tertiary mb-3">30-day sentiment trend</p>
                    {lsen
                        ? <div className="h-32 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
                        : sentiment && sentiment.length > 0 ? (
                            <div className="space-y-2">
                                <div className={cn("flex items-end gap-1 h-32 transition-opacity duration-200", chartFetch && "opacity-50")}>
                                    {sentiment.slice(-20).map((day) => (
                                        <div key={day.date} className="flex-1 flex flex-col justify-end gap-0.5">
                                            {SENT_STACKED.map((k) => day[k] > 0 && (
                                                <div key={k} className={cn("w-full rounded-sm", SENT_COLORS[k])}
                                                     style={{ height: `${(day[k] / sentimentMax) * 100}%`, minHeight: 2 }} />
                                            ))}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex gap-2 flex-wrap">
                                    {SENT_LEGEND.map((k) => (
                                        <div key={k} className="flex items-center gap-1">
                                            <div className={cn("w-2 h-2 rounded-full", SENT_COLORS[k])} />
                                            <span className="text-[10px] text-text-tertiary">{SENT_LABELS[k]}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : <p className="text-sm text-text-tertiary text-center py-10">No data yet</p>
                    }
                </Card>

                {/* Col 2: Top questions */}
                <Card>
                    <CardTitle className="mb-1">Most asked questions</CardTitle>
                    <p className="text-xs text-text-tertiary mb-3">What customers ask most</p>
                    {lt
                        ? <div className="space-y-2">{[1,2,3,4,5].map(i => <div key={i} className="h-7 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />)}</div>
                        : topQuestions && topQuestions.length > 0 ? (
                            <div className="space-y-2.5">
                                {topQuestions.map((q, i) => {
                                    const maxCount = topQuestions[0]?.count ?? 1;
                                    return (
                                        <div key={i} className="space-y-1">
                                            <div className="flex items-center justify-between gap-3">
                                                <span className="text-xs text-text-secondary truncate flex-1">{q.messageText}</span>
                                                <StatValue value={`${q.count}?`} loading={topFetch} className="text-xs font-semibold text-text-tertiary shrink-0" />
                                            </div>
                                            <div className="h-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden">
                                                <div className="h-full bg-primary-400 rounded-full" style={{ width: `${(q.count / maxCount) * 100}%` }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : <p className="text-sm text-text-tertiary text-center py-10">No data yet</p>
                    }
                </Card>

                {/* Col 3: Messages */}
                <Card padding="none">
                    <div className="p-4 pb-0">
                        <CardTitle className="mb-0.5">Messages needing attention</CardTitle>
                        <p className="text-xs text-text-tertiary mb-1">Tap a message to see details</p>
                    </div>
                    <MsgTabBar scrollRefs={{ unanswered: unansweredScrollRef, handoff: handoffScrollRef }} />
                    <div className="px-4 pb-4">
                        {renderMessageList(
                            msgTab,
                            msgTab === "unanswered" ? unansweredItems : handoffItems,
                            msgTab === "unanswered" ? lu : lh,
                            msgTab === "unanswered" ? fu : fh,
                            msgTab === "unanswered" ? luNext : lhNext,
                            msgTab === "unanswered" ? unansweredScrollRef : handoffScrollRef,
                        )}
                    </div>
                </Card>
            </div>
        </div>
    );
}

function PlatformPanel({ data, isLoading, isFetching }: {
    data: ReturnType<typeof useAnalyticsSummary>["data"];
    isLoading: boolean;
    isFetching: boolean;
}) {
    const { impact } = useHaptics();
    return (
        <div className="space-y-4">
            {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {[1,2,3,4,5,6].map(i => <SkeletonStatCard key={i} />)}
                </div>
            ) : data ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    <StatCard icon={<Users2 className="w-5 h-5" />} label="Total Groups" value={data.totalGroups} loading={isFetching} onClick={() => impact("light")} />
                    <StatCard icon={<Radio className="w-5 h-5" />} label="Active Groups" value={data.activeGroups} iconColor="text-success" loading={isFetching} onClick={() => impact("light")} />
                    <StatCard icon={<Zap className="w-5 h-5" />} label="Total Members" value={data.totalMembers} iconColor="text-warning" loading={isFetching} onClick={() => impact("light")} />
                    <StatCard icon={<Scroll className="w-5 h-5" />} label="Active Directives" value={data.activeDirectives} iconColor="text-info" loading={isFetching} onClick={() => impact("light")} />
                    <StatCard icon={<Bot className="w-5 h-5" />} label="Registered Bots" value={data.registeredBots} iconColor="text-primary-500" loading={isFetching} onClick={() => impact("light")} />
                    <StatCard icon={<Network className="w-5 h-5" />} label="Assigned Bots" value={data.assignedBots} iconColor="text-primary-300" loading={isFetching} onClick={() => impact("light")} />
                </div>
            ) : null}
            {data && <MoodChart distribution={data.moodDistribution} loading={isFetching} />}
        </div>
    );
}

type DashTab = "insights" | "platform";

function DashboardPage() {
    const { user } = useAuth();
    const { impact, selection } = useHaptics();
    const { data, isLoading, isFetching: platformFetching } = useAnalyticsSummary();
    const { data: botsData } = useBots({ page: 0, size: 50, includeInactive: false });
    const activeBots = botsData?.content ?? [];
    const hasBots = activeBots.length > 0;

    const [activeTab, setActiveTab] = useState<DashTab>("insights");
    const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
    const [days, setDays] = useState<7 | 14 | 30>(7);

    useEffect(() => {
        if (!hasBots) setActiveTab("platform");
    }, [hasBots]);

    const selectedBot = activeBots.find((b) => b.id === selectedBotId) ?? activeBots[0] ?? null;

    const handleTabChange = (tab: DashTab) => { selection(); setActiveTab(tab); };
    const handleBotChange = (id: number) => { impact("light"); setSelectedBotId(id); };

    return (
        <div>
            <div className="mb-5">
                <h1 className="text-xl font-bold text-text-primary font-display">
                    {getGreeting()}, {user?.username ?? "Admin"}
                </h1>
                <p className="text-sm text-text-secondary mt-0.5">Here's what's happening today</p>
            </div>

            <div className="flex items-center justify-between gap-3 mb-5">
                {hasBots ? (
                    <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06]">
                        <button
                            onClick={() => handleTabChange("insights")}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                activeTab === "insights" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary hover:text-text-secondary",
                            )}
                        >
                            <BarChart2 className="w-3.5 h-3.5" />
                            Insights
                        </button>
                        <button
                            onClick={() => handleTabChange("platform")}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                activeTab === "platform" ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary hover:text-text-secondary",
                            )}
                        >
                            <Layers className="w-3.5 h-3.5" />
                            Platform
                        </button>
                    </div>
                ) : <div />}

                {hasBots && activeTab === "insights" && selectedBot && (
                    activeBots.length > 1 ? (
                        <div className="relative">
                            <select
                                value={selectedBot.id}
                                onChange={(e) => handleBotChange(Number(e.target.value))}
                                className="appearance-none rounded-xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] text-text-primary pl-3 pr-7 py-1.5 text-xs font-semibold focus-ring focus:border-primary-300 max-w-[140px]"
                            >
                                {activeBots.map((b) => (
                                    <option key={b.id} value={b.id}>@{b.botUsername}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-text-tertiary pointer-events-none" />
                        </div>
                    ) : (
                        <span className="text-xs text-text-tertiary">@{selectedBot.botUsername}</span>
                    )
                )}
            </div>

            {activeTab === "insights" && selectedBot ? (
                <BotInsightsPanel bot={selectedBot} days={days} onDaysChange={setDays} />
            ) : activeTab === "insights" ? (
                <Card>
                    <div className="py-10 text-center">
                        <Bot className="w-10 h-10 text-text-tertiary mx-auto mb-3" />
                        <p className="text-sm font-semibold text-text-primary mb-1">No bots yet</p>
                        <p className="text-xs text-text-secondary mb-4">Add a bot to your Telegram group to start seeing insights</p>
                        <Link to="/bots/new" className="text-xs font-semibold text-primary-500">Register a bot ?</Link>
                    </div>
                </Card>
            ) : (
                <div className="space-y-5">
                    <PlatformPanel data={data} isLoading={isLoading} isFetching={platformFetching} />
                    <Card>
                        <CardTitle className="mb-4">Quick Actions</CardTitle>
                        <div className="space-y-1">
                            <QuickLink to="/groups/" label="Manage Groups" icon={<Users2 className="w-4 h-4" />} />
                            <QuickLink to="/bots" label="Manage Bots" icon={<Bot className="w-4 h-4" />} />
                            <QuickLink to="/bots/new" label="Register New Bot" icon={<Bot className="w-4 h-4" />} />
                            <QuickLink to="/theme" label="Choose theme" icon={<Moon className="w-4 h-4" />} />
                        </div>
                    </Card>
                </div>
            )}

            {activeTab === "insights" && selectedBot && (
                <div className="mt-4 lg:hidden">
                    <Card>
                        <CardTitle className="mb-3">Quick Actions</CardTitle>
                        <div className="space-y-1">
                            <QuickLink to="/groups/" label="Manage Groups" icon={<Users2 className="w-4 h-4" />} />
                            <QuickLink to="/bots" label="Manage Bots" icon={<Bot className="w-4 h-4" />} />
                            <QuickLink to="/theme" label="Choose theme" icon={<Moon className="w-4 h-4" />} />
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}

function QuickLink({ to, label, icon }: { to: string; label: string; icon: React.ReactNode }) {
    const { selection } = useHaptics();
    return (
        <Link onClick={() => selection()} to={to}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-black/[0.03] dark:hover:bg-white/[0.04] active:bg-black/[0.05] dark:active:bg-white/[0.06] transition-colors group"
        >
            <div className="flex items-center gap-3 text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                <span className="text-primary-400">{icon}</span>
                {label}
            </div>
            <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-text-secondary transition-colors" />
        </Link>
    );
}

function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
}