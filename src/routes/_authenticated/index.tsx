import {useState} from "react";
import {createFileRoute, Link} from "@tanstack/react-router";
import {
    Users2, Zap, Bot, Scroll, Radio, Network, ArrowRight,
    Moon, TrendingUp, MessageCircleQuestion, PhoneForwarded, BarChart2,
    AlertCircle, ChevronDown, Layers,
} from "lucide-react";
import {Card, CardTitle} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {SkeletonStatCard} from "@/components/ui/skeleton";
import {StatCard, MoodChart} from "@/components/dashboard";
import {
    useAnalyticsSummary, useBots,
    useInsightsSummary, useInsightsUnanswered,
    useInsightsTopQuestions, useInsightsHandoff,
    useInsightsSentiment,
} from "@/hooks";
import {useAuth} from "@/lib/auth";
import {useHaptics} from "@/hooks/use-haptics.ts";
import {cn} from "@/lib/utils";
import type {RegisteredBot} from "@/lib/types";

export const Route = createFileRoute("/_authenticated/")({
    component: DashboardPage,
});

const SENT_COLORS = {
    positive: "bg-success",
    neutral: "bg-info",
    negative: "bg-warning",
    frustrated: "bg-danger",
} as const;
type SentKey = keyof typeof SENT_COLORS;
const SENT_STACKED: SentKey[] = ["frustrated", "negative", "neutral", "positive"];
const SENT_LEGEND: SentKey[] = ["positive", "neutral", "negative", "frustrated"];
const SENT_LABELS: Record<SentKey, string> = {
    positive: "Positive", neutral: "Neutral", negative: "Negative", frustrated: "Frustrated",
};

function StatValue({value, loading, className}: { value: string | number; loading: boolean; className?: string }) {
    if (loading) return <div
        className={cn("h-6 w-12 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse", className)}/>;
    return <span className={className}>{value}</span>;
}

function BotInsightsPanel({bot, days, onDaysChange}: {
    bot: RegisteredBot;
    days: 7 | 14 | 30;
    onDaysChange: (d: 7 | 14 | 30) => void;
}) {
    const {impact} = useHaptics();
    const {data: summary, isLoading: ls, isFetching: fs} = useInsightsSummary(bot.id, days);
    const {data: unanswered, isLoading: lu, isFetching: fu} = useInsightsUnanswered(bot.id, days);
    const {data: topQuestions, isLoading: lt, isFetching: ft} = useInsightsTopQuestions(bot.id, days);
    const {data: handoff, isLoading: lh} = useInsightsHandoff(bot.id, days);
    const {data: sentiment, isLoading: lsen} = useInsightsSentiment(bot.id, 30);

    const unansweredItems = unanswered?.content ?? [];
    const handoffItems = handoff?.content ?? [];
    const sentimentMax = sentiment?.length
        ? Math.max(...sentiment.map((d) => d.positive + d.neutral + d.negative + d.frustrated), 1)
        : 1;
    const formatDate = (iso: string) =>
        new Date(iso).toLocaleDateString(undefined, {month: "short", day: "numeric"});

    // Shimmer when switching bot or days — but only on numeric values, not the whole panel
    const numLoading = ls || fs;

    const summaryStats = [
        {
            label: "Interactions",
            value: summary?.totalInteractions ?? 0,
            icon: <TrendingUp className="w-4 h-4"/>,
            color: "text-primary-500",
            bg: "bg-primary-50 dark:bg-primary-500/15"
        },
        {
            label: "Unanswered",
            value: summary?.unansweredCount ?? 0,
            icon: <MessageCircleQuestion className="w-4 h-4"/>,
            color: "text-warning",
            bg: "bg-warning-light dark:bg-warning/15"
        },
        {
            label: "Handoffs",
            value: summary?.pendingHandoffCount ?? 0,
            icon: <PhoneForwarded className="w-4 h-4"/>,
            color: "text-danger",
            bg: "bg-danger-light dark:bg-danger/15"
        },
        {
            label: "Positive",
            value: summary ? `${summary.positiveRatePct.toFixed(0)}%` : "—",
            icon: <BarChart2 className="w-4 h-4"/>,
            color: "text-success",
            bg: "bg-success-light dark:bg-success/15"
        },
    ];

    return (
        <div className="space-y-4">
            {/* Time range selector */}
            <div className="flex items-center gap-2">
                <span className="text-xs text-text-tertiary">Last</span>
                {([7, 14, 30] as const).map((d) => (
                    <button key={d}
                            onClick={() => {
                                impact("light");
                                onDaysChange(d);
                            }}
                            className={cn(
                                "px-3 py-1 rounded-full text-xs font-semibold transition-all active:scale-95",
                                days === d ? "bg-primary-500 text-white" : "bg-black/[0.04] dark:bg-white/[0.06] text-text-tertiary hover:text-text-secondary",
                            )}>{d}d</button>
                ))}
            </div>

            {/* ?? 4 summary stat cards ?? */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {summaryStats.map(({label, value, icon, color, bg}) => (
                    <Card key={label} padding="sm" className="active:scale-[0.97] transition-transform">
                        <div
                            className={cn("w-8 h-8 rounded-xl flex items-center justify-center mb-2", bg, color)}>{icon}</div>
                        <StatValue value={value} loading={numLoading}
                                   className="text-xl font-bold text-text-primary block"/>
                        <div className="text-[11px] text-text-tertiary uppercase tracking-wide mt-0.5">{label}</div>
                    </Card>
                ))}
            </div>

            <div className="hidden lg:grid lg:grid-cols-2 lg:gap-4">
                {/* Left: sentiment + top questions */}
                <div className="space-y-4">
                    <Card>
                        <CardTitle className="mb-3">Sentiment - 30 days</CardTitle>
                        {lsen
                            ? <div className="h-28 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>
                            : sentiment && sentiment.length > 0 ? (
                                <div className="space-y-2">
                                    <div className="flex items-end gap-1 h-28">
                                        {sentiment.slice(-20).map((day) => (
                                            <div key={day.date} className="flex-1 flex flex-col justify-end gap-0.5">
                                                {SENT_STACKED.map((k) => day[k] > 0 && (
                                                    <div key={k} className={cn("w-full rounded-sm", SENT_COLORS[k])}
                                                         style={{
                                                             height: `${(day[k] / sentimentMax) * 100}%`,
                                                             minHeight: 2
                                                         }}/>
                                                ))}
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex gap-3 flex-wrap">
                                        {SENT_LEGEND.map((k) => (
                                            <div key={k} className="flex items-center gap-1">
                                                <div className={cn("w-2 h-2 rounded-full", SENT_COLORS[k])}/>
                                                <span className="text-[11px] text-text-tertiary">{SENT_LABELS[k]}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ) : <p className="text-sm text-text-tertiary text-center py-6">No sentiment data yet</p>
                        }
                    </Card>

                    <Card>
                        <CardTitle className="mb-3">Top Questions</CardTitle>
                        {lt
                            ? <div className="space-y-2">{[1, 2, 3, 4, 5].map(i => <div key={i}
                                                                                        className="h-7 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>)}</div>
                            : topQuestions && topQuestions.length > 0 ? (
                                <div className="space-y-2">
                                    {topQuestions.map((q, i) => {
                                        const maxCount = topQuestions[0]?.count ?? 1;
                                        return (
                                            <div key={i} className="space-y-1">
                                                <div className="flex items-center justify-between gap-3">
                                                    <span
                                                        className="text-xs text-text-secondary truncate flex-1">{q.messageText}</span>
                                                    <StatValue value={`${q.count}?`} loading={ft}
                                                               className="text-xs font-semibold text-text-tertiary shrink-0"/>
                                                </div>
                                                <div
                                                    className="h-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden">
                                                    <div
                                                        className="h-full bg-primary-400 rounded-full transition-all duration-500"
                                                        style={{width: `${(q.count / maxCount) * 100}%`}}/>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            ) : <p className="text-sm text-text-tertiary text-center py-4">No data yet</p>
                        }
                    </Card>
                </div>

                {/* Right: unanswered + handoff */}
                <div className="space-y-4">
                    <Card>
                        <div className="flex items-center justify-between mb-3">
                            <CardTitle>Unanswered</CardTitle>
                            <StatValue value={unanswered?.totalElements ?? 0} loading={fu}
                                       className="text-xs text-text-tertiary"/>
                        </div>
                        {lu
                            ? <div className="space-y-2">{[1, 2, 3].map(i => <div key={i}
                                                                                  className="h-12 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>)}</div>
                            : unansweredItems.length > 0 ? (
                                <div className="space-y-2">
                                    {unansweredItems.slice(0, 5).map((msg) => (
                                        <div key={msg.id} onClick={() => impact("light")}
                                             className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 bg-black/[0.025] dark:bg-white/[0.04] active:bg-black/[0.05] dark:active:bg-white/[0.07] transition-colors cursor-pointer">
                                            <div
                                                className="w-6 h-6 rounded-full bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center text-primary-500 text-[10px] font-bold shrink-0">
                                                {msg.userName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span
                                                        className="text-xs font-semibold text-text-primary">{msg.userName}</span>
                                                    <span
                                                        className="text-[10px] text-text-tertiary shrink-0">{formatDate(msg.occurredAt)}</span>
                                                </div>
                                                <p className="text-xs text-text-secondary truncate">{msg.messageText}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 py-3 text-sm text-success">
                                    <AlertCircle className="w-4 h-4"/> No unanswered messages
                                </div>
                            )
                        }
                    </Card>

                    <Card>
                        <div className="flex items-center justify-between mb-3">
                            <CardTitle>Handoff Queue</CardTitle>
                            {(handoff?.totalElements ?? 0) > 0 && (
                                <Badge variant="danger">{handoff?.totalElements ?? 0}</Badge>
                            )}
                        </div>
                        {lh
                            ? <div className="space-y-2">{[1, 2].map(i => <div key={i}
                                                                               className="h-12 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>)}</div>
                            : handoffItems.length > 0 ? (
                                <div className="space-y-2">
                                    {handoffItems.map((msg) => (
                                        <div key={msg.id} onClick={() => impact("medium")}
                                             className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 bg-danger-light dark:bg-danger/10 border border-danger/20 active:opacity-80 transition-opacity cursor-pointer">
                                            <div
                                                className="w-6 h-6 rounded-full bg-danger/15 flex items-center justify-center text-danger text-[10px] font-bold shrink-0">
                                                {msg.userName.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span
                                                        className="text-xs font-semibold text-text-primary">{msg.userName}</span>
                                                    <span
                                                        className="text-[10px] text-text-tertiary shrink-0">{formatDate(msg.occurredAt)}</span>
                                                </div>
                                                <p className="text-xs text-text-secondary truncate">{msg.messageText}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : <p className="text-sm text-text-tertiary text-center py-4">No pending handoffs</p>
                        }
                    </Card>
                </div>
            </div>

            {/* ?? Mobile: stacked ?? */}
            <div className="lg:hidden space-y-4">
                {/* Sentiment chart */}
                <Card>
                    <CardTitle className="mb-3">Sentiment — 30 days</CardTitle>
                    {lsen
                        ? <div className="h-20 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>
                        : sentiment && sentiment.length > 0 ? (
                            <div className="space-y-2">
                                <div className="flex items-end gap-0.5 h-20">
                                    {sentiment.slice(-21).map((day) => (
                                        <div key={day.date} className="flex-1 flex flex-col justify-end gap-0.5">
                                            {SENT_STACKED.map((k) => day[k] > 0 && (
                                                <div key={k} className={cn("w-full rounded-sm", SENT_COLORS[k])}
                                                     style={{
                                                         height: `${(day[k] / sentimentMax) * 100}%`,
                                                         minHeight: 2
                                                     }}/>
                                            ))}
                                        </div>
                                    ))}
                                </div>
                                <div className="flex gap-2.5 flex-wrap">
                                    {SENT_LEGEND.map((k) => (
                                        <div key={k} className="flex items-center gap-1">
                                            <div className={cn("w-1.5 h-1.5 rounded-full", SENT_COLORS[k])}/>
                                            <span className="text-[10px] text-text-tertiary">{SENT_LABELS[k]}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : <p className="text-sm text-text-tertiary text-center py-4">No sentiment data yet</p>
                    }
                </Card>

                {/* Top questions */}
                <Card>
                    <CardTitle className="mb-3">Top Questions</CardTitle>
                    {lt
                        ? <div className="space-y-2">{[1, 2, 3].map(i => <div key={i}
                                                                              className="h-6 rounded-lg bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>)}</div>
                        : topQuestions && topQuestions.length > 0 ? (
                            <div className="space-y-2">
                                {topQuestions.slice(0, 5).map((q, i) => {
                                    const maxCount = topQuestions[0]?.count ?? 1;
                                    return (
                                        <div key={i} className="space-y-0.5">
                                            <div className="flex items-center justify-between gap-2">
                                                <span
                                                    className="text-xs text-text-secondary truncate flex-1">{q.messageText}</span>
                                                <StatValue value={`${q.count}?`} loading={ft}
                                                           className="text-[11px] font-semibold text-text-tertiary shrink-0"/>
                                            </div>
                                            <div
                                                className="h-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden">
                                                <div className="h-full bg-primary-400 rounded-full"
                                                     style={{width: `${(q.count / maxCount) * 100}%`}}/>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : <p className="text-xs text-text-tertiary text-center py-3">No data yet</p>
                    }
                </Card>

                {/* Unanswered + Handoff as two compact cards */}
                <div className="grid grid-cols-2 gap-3">
                    <Card padding="sm" className="active:scale-[0.97] transition-transform"
                          onClick={() => impact("light")}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-text-primary">Unanswered</span>
                            {(unanswered?.totalElements ?? 0) > 0 && (
                                <Badge variant="warning">{unanswered?.totalElements ?? 0}</Badge>
                            )}
                        </div>
                        {lu
                            ? <div className="h-10 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>
                            : unansweredItems.length > 0 ? (
                                <div className="space-y-1">
                                    {unansweredItems.slice(0, 2).map((msg) => (
                                        <p key={msg.id}
                                           className="text-xs text-text-secondary truncate">{msg.messageText}</p>
                                    ))}
                                    {unansweredItems.length > 2 && (
                                        <p className="text-[10px] text-text-tertiary">+{unansweredItems.length - 2} more</p>
                                    )}
                                </div>
                            ) : (
                                <div className="flex items-center gap-1 text-xs text-success">
                                    <AlertCircle className="w-3 h-3"/> None
                                </div>
                            )
                        }
                    </Card>

                    <Card padding="sm" className="active:scale-[0.97] transition-transform"
                          onClick={() => impact("light")}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold text-text-primary">Handoffs</span>
                            {(handoff?.totalElements ?? 0) > 0 && (
                                <Badge variant="danger">{handoff?.totalElements ?? 0}</Badge>
                            )}
                        </div>
                        {lh
                            ? <div className="h-10 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>
                            : handoffItems.length > 0 ? (
                                <div className="space-y-1">
                                    {handoffItems.slice(0, 2).map((msg) => (
                                        <div key={msg.id} className="flex items-start gap-1">
                                            <span
                                                className="text-[10px] font-semibold text-danger shrink-0">{msg.userName}</span>
                                            <span
                                                className="text-xs text-text-secondary truncate">{msg.messageText}</span>
                                        </div>
                                    ))}
                                </div>
                            ) : <p className="text-xs text-text-tertiary">No pending</p>
                        }
                    </Card>
                </div>
            </div>
        </div>
    );
}

// ?? Platform overview panel ???????????????????????????????????????????????????

function PlatformPanel({data, isLoading}: {
    data: ReturnType<typeof useAnalyticsSummary>["data"];
    isLoading: boolean;
}) {
    return (
        <div className="space-y-4">
            {isLoading ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {[1, 2, 3, 4, 5, 6].map(i => <SkeletonStatCard key={i}/>)}
                </div>
            ) : data ? (
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="animate-in stagger-1"><StatCard icon={<Users2 className="w-5 h-5"/>}
                                                                    label="Total Groups" value={data.totalGroups}/>
                    </div>
                    <div className="animate-in stagger-2"><StatCard icon={<Radio className="w-5 h-5"/>}
                                                                    label="Active Groups" value={data.activeGroups}
                                                                    iconColor="text-success"/></div>
                    <div className="animate-in stagger-3"><StatCard icon={<Zap className="w-5 h-5"/>}
                                                                    label="Total Members" value={data.totalMembers}
                                                                    iconColor="text-warning"/></div>
                    <div className="animate-in stagger-4"><StatCard icon={<Scroll className="w-5 h-5"/>}
                                                                    label="Active Directives"
                                                                    value={data.activeDirectives}
                                                                    iconColor="text-info"/></div>
                    <div className="animate-in stagger-5"><StatCard icon={<Bot className="w-5 h-5"/>}
                                                                    label="Registered Bots" value={data.registeredBots}
                                                                    iconColor="text-primary-500"/></div>
                    <div className="animate-in stagger-6"><StatCard icon={<Network className="w-5 h-5"/>}
                                                                    label="Assigned Bots" value={data.assignedBots}
                                                                    iconColor="text-primary-300"/></div>
                </div>
            ) : null}
            {data && <div className="animate-in stagger-6"><MoodChart distribution={data.moodDistribution}/></div>}
        </div>
    );
}

// ?? Dashboard ?????????????????????????????????????????????????????????????????

type DashTab = "insights" | "platform";

function DashboardPage() {
    const {user} = useAuth();
    const {impact, selection} = useHaptics();
    const {data, isLoading} = useAnalyticsSummary();
    const {data: botsData} = useBots({page: 0, size: 50, includeInactive: false});
    const activeBots = botsData?.content ?? [];
    const hasBots = activeBots.length > 0;

    const [activeTab, setActiveTab] = useState<DashTab>(hasBots ? "insights" : "platform");
    const [selectedBotId, setSelectedBotId] = useState<number | null>(null);
    const [days, setDays] = useState<7 | 14 | 30>(7);
    const selectedBot = activeBots.find((b) => b.id === selectedBotId) ?? activeBots[0] ?? null;

    const greeting = getGreeting();

    const handleTabChange = (tab: DashTab) => {
        selection();
        setActiveTab(tab);
    };

    const handleBotChange = (id: number) => {
        impact("light");
        setSelectedBotId(id);
    };

    return (
        <div className="animate-in">
            {/* ?? Header ?? */}
            <div className="mb-5">
                <h1 className="text-xl font-bold text-text-primary font-display">
                    {greeting}, {user?.username ?? "Admin"}
                </h1>
                <p className="text-sm text-text-secondary mt-0.5">
                    Here's what's happening across your platform
                </p>
            </div>

            {/* ?? Bot selector + tab pills row ?? */}
            <div className="flex items-center justify-between gap-3 mb-5">
                {/* Tab pills — shown only when bots exist */}
                {hasBots ? (
                    <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06]">
                        <button
                            onClick={() => handleTabChange("insights")}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                activeTab === "insights"
                                    ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                                    : "text-text-tertiary hover:text-text-secondary",
                            )}
                        >
                            <BarChart2 className="w-3.5 h-3.5"/>
                            Insights
                        </button>
                        <button
                            onClick={() => handleTabChange("platform")}
                            className={cn(
                                "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                activeTab === "platform"
                                    ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                                    : "text-text-tertiary hover:text-text-secondary",
                            )}
                        >
                            <Layers className="w-3.5 h-3.5"/>
                            Platform
                        </button>
                    </div>
                ) : (
                    <div/>
                )}

                {/* Bot selector — shown only on insights tab */}
                {hasBots && activeTab === "insights" && selectedBot && activeBots.length > 1 && (
                    <div className="relative">
                        <select
                            value={selectedBot.id}
                            onChange={(e) => handleBotChange(Number(e.target.value))}
                            className="appearance-none rounded-xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] text-text-primary pl-3 pr-7 py-1.5 text-xs font-semibold focus-ring focus:border-primary-300 max-w-[140px] truncate"
                        >
                            {activeBots.map((b) => (
                                <option key={b.id} value={b.id}>@{b.botUsername}</option>
                            ))}
                        </select>
                        <ChevronDown
                            className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-text-tertiary pointer-events-none"/>
                    </div>
                )}
                {hasBots && activeTab === "insights" && selectedBot && activeBots.length === 1 && (
                    <span className="text-xs text-text-tertiary">@{selectedBot.botUsername}</span>
                )}
            </div>

            {/* ?? Tab content ?? */}
            {activeTab === "insights" && selectedBot ? (
                <BotInsightsPanel bot={selectedBot} days={days} onDaysChange={setDays}/>
            ) : activeTab === "insights" && !selectedBot ? (
                <Card>
                    <div className="py-8 text-center">
                        <Bot className="w-10 h-10 text-text-tertiary mx-auto mb-3"/>
                        <p className="text-sm font-medium text-text-primary mb-1">No bots registered</p>
                        <p className="text-xs text-text-secondary mb-4">Register a bot to see business insights</p>
                        <Link to="/bots/new" className="text-xs font-semibold text-primary-500 hover:underline">
                            Register a bot ?
                        </Link>
                    </div>
                </Card>
            ) : (
                <div className="space-y-5">
                    <PlatformPanel data={data} isLoading={isLoading}/>
                    <Card>
                        <CardTitle className="mb-4">Quick Actions</CardTitle>
                        <div className="space-y-1">
                            <QuickLink to="/groups/" label="Manage Groups" icon={<Users2 className="w-4 h-4"/>}/>
                            <QuickLink to="/bots" label="Manage Bots" icon={<Bot className="w-4 h-4"/>}/>
                            <QuickLink to="/bots/new" label="Register New Bot" icon={<Bot className="w-4 h-4"/>}/>
                            <QuickLink to="/theme" label="Choose theme" icon={<Moon className="w-4 h-4"/>}/>
                        </div>
                    </Card>
                </div>
            )}

            {/* On insights tab, show quick actions below on mobile */}
            {activeTab === "insights" && selectedBot && (
                <div className="mt-4 lg:hidden">
                    <Card>
                        <CardTitle className="mb-3">Quick Actions</CardTitle>
                        <div className="space-y-1">
                            <QuickLink to="/groups/" label="Manage Groups" icon={<Users2 className="w-4 h-4"/>}/>
                            <QuickLink to="/bots" label="Manage Bots" icon={<Bot className="w-4 h-4"/>}/>
                            <QuickLink to="/theme" label="Choose theme" icon={<Moon className="w-4 h-4"/>}/>
                        </div>
                    </Card>
                </div>
            )}
        </div>
    );
}

// ?? Helpers ???????????????????????????????????????????????????????????????????

function QuickLink({to, label, icon}: { to: string; label: string; icon: React.ReactNode }) {
    const {selection} = useHaptics();
    return (
        <Link onClick={() => selection()} to={to}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-black/[0.03] dark:hover:bg-white/[0.04] active:bg-black/[0.05] dark:active:bg-white/[0.06] transition-colors group"
        >
            <div
                className="flex items-center gap-3 text-sm text-text-secondary group-hover:text-text-primary transition-colors">
                <span className="text-primary-400">{icon}</span>
                {label}
            </div>
            <ArrowRight className="w-4 h-4 text-text-tertiary group-hover:text-text-secondary transition-colors"/>
        </Link>
    );
}

function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
}