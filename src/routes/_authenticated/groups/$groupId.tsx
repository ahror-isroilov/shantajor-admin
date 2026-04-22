import {createFileRoute, Link} from "@tanstack/react-router";
import { SettingsMinimalistic, Notes, UserRounded, ShieldUser } from "@solar-icons/react";
import {useState, useRef, useEffect} from "react";
import {formatDistanceToNow} from "date-fns";
import {ru as ruLocale} from "date-fns/locale/ru";
import {
    ArrowLeft, Power, PowerOff, Zap, Users2,
    RefreshCw, CheckCircle2, AlertTriangle, XCircle,
    Clock, Crown, Shield, Info, Sparkles, MessageSquare,
} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {PageHeader} from "@/components/ui/page-header";
import {Skeleton} from "@/components/ui/skeleton";
import {EmptyState} from "@/components/ui/empty-state";
import {MoodBadge, GroupConfigForm, DirectiveList} from "@/components/groups";
import {FixStepsAccordion} from "@/components/bots/fix-steps-accordion";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody,
} from "@/components/ui/dialog";
import {
    useGroupDetail, useGroupConfig, useUpdateGroupConfig, useGroupMood,
    useGroupDirectives, useInfiniteGroupMembers, useToggleGroupStatus,
    useVerifyGroup, usePlanLimit, useGroupAdmins,
} from "@/hooks";
import {cn} from "@/lib/utils";
import type {UpdateGroupConfig, GroupVerifyResponse, OnboardingStatus, GroupTelegramAdmin, MemberProfile} from "@/lib/types";
import {useHaptics} from "@/hooks/use-haptics.ts";
import {useTranslation} from "react-i18next";
import {ApiRequestError, PlanLimitError} from "@/lib/api-client";
import {toast} from "sonner";
import {PlanLimitDialog} from "@/components/ui/plan-limit-dialog";
import type {InfiniteData, UseInfiniteQueryResult} from "@tanstack/react-query";
import type {PageDto} from "@/lib/types";
import {Loader2} from "lucide-react";

export const Route = createFileRoute("/_authenticated/groups/$groupId")({
    component: GroupDetailPage,
});

type TabId = "config" | "directives" | "members" | "admins";

const tabs: { id: TabId; labelKey: string; icon: React.ElementType }[] = [
    {id: "config",     labelKey: "groups.detail.tabs.config",     icon: SettingsMinimalistic},
    {id: "directives", labelKey: "groups.detail.tabs.directives", icon: Notes},
    {id: "members",    labelKey: "groups.detail.tabs.members",    icon: UserRounded},
    {id: "admins",     labelKey: "groups.detail.tabs.admins",     icon: ShieldUser},
];

type HealthStatusKey = "healthy" | "warning" | "blocked" | "pending";

const statusMeta: Record<HealthStatusKey, {
    icon: React.ElementType; iconClass: string; labelKey: string;
    dotColor: string; bg: string; border: string;
}> = {
    healthy: { icon: CheckCircle2, iconClass: "text-success",      dotColor: "bg-success",  labelKey: "groups.detail.health.status.healthy", bg: "bg-success-light dark:bg-success/10",          border: "border-success/25" },
    warning: { icon: AlertTriangle, iconClass: "text-warning",     dotColor: "bg-warning",  labelKey: "groups.detail.health.status.warning", bg: "bg-warning-light dark:bg-warning/10",          border: "border-warning/25" },
    blocked: { icon: XCircle,       iconClass: "text-danger",      dotColor: "bg-danger",   labelKey: "groups.detail.health.status.blocked", bg: "bg-danger-light dark:bg-danger/10",            border: "border-danger/25"  },
    pending: { icon: Clock,         iconClass: "text-text-tertiary", dotColor: "bg-text-tertiary", labelKey: "groups.detail.health.status.pending", bg: "bg-black/[0.03] dark:bg-white/[0.04]", border: "border-border-subtle" },
};

function SectionLabel({ label }: { label: string }) {
    return <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-2">{label}</p>;
}

function ListGroup({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-3xl overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.06]">
            {children}
        </div>
    );
}

function ListRow({ label, sublabel, right, onClick, danger }: {
    label: string; sublabel?: string;
    right?: React.ReactNode; onClick?: () => void; danger?: boolean;
}) {
    const Tag = onClick ? "button" : "div";
    return (
        <Tag
            {...(onClick ? { type: "button", onClick } : {})}
            className={cn(
                "flex items-center gap-3 w-full px-4 py-3 text-left transition-colors",
                onClick && "active:bg-black/[0.04] dark:active:bg-white/[0.05]",
                danger && "text-danger",
            )}
        >
            <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium leading-tight", danger ? "text-danger" : "text-text-primary")}>{label}</p>
                {sublabel && <p className="text-[11px] text-text-tertiary mt-0.5 leading-tight">{sublabel}</p>}
            </div>
            {right && <div className="shrink-0">{right}</div>}
        </Tag>
    );
}

function HealthSection({
                           groupId, onboardingStatus, lastVerifiedAt, fixSteps: initialFixSteps,
                       }: {
    groupId: number; onboardingStatus: OnboardingStatus;
    lastVerifiedAt?: string | null; fixSteps?: string[];
}) {
    const { t, i18n } = useTranslation();
    const { impact } = useHaptics();
    const verify = useVerifyGroup(groupId);
    const [verifyResult, setVerifyResult] = useState<GroupVerifyResponse | null>(null);

    const status = verifyResult?.status ?? onboardingStatus;
    const fixSteps = verifyResult?.fixSteps ?? initialFixSteps ?? [];
    const checkedAt = verifyResult?.checkedAt ?? lastVerifiedAt;
    const needsFix = status === "warning" || status === "blocked";
    const cfg = statusMeta[(status as HealthStatusKey) in statusMeta ? (status as HealthStatusKey) : "pending"];
    const handleVerify = () => {
        impact("medium");
        verify.mutate(undefined, {
            onSuccess: (data) => {
                setVerifyResult(data);
                data.status === "healthy"
                    ? toast.success(t("groups.detail.health.toastHealthy"))
                    : toast.warning(t("groups.detail.health.toastWarning"));
            },
        });
    };

    return (
        <div className="space-y-3">
            <ListGroup>
                <ListRow
                    label={t(cfg.labelKey)}
                    sublabel={checkedAt
                        ? `${t("groupDetail.lastCheckedDate")} ${formatDistanceToNow(new Date(checkedAt), {addSuffix: true, ...(i18n.language === "ru" ? {locale: ruLocale} : {})})}`
                        : onboardingStatus === "pending" ? t("groups.detail.health.addBotNote") : undefined
                    }
                    right={
                        <div className="flex items-center gap-2">
                            <span className={cn("w-2 h-2 rounded-full shrink-0", cfg.dotColor)} />
                            <button
                                type="button"
                                onClick={handleVerify}
                                disabled={verify.isPending || onboardingStatus === "pending"}
                                className="flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 disabled:opacity-40"
                            >
                                {verify.isPending
                                    ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    : <RefreshCw className="w-3.5 h-3.5" />
                                }
                                {t("groupDetail.recheckBtn")}
                            </button>
                        </div>
                    }
                />
            </ListGroup>

            {needsFix && fixSteps.length > 0 && (
                <div>
                    <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-2">
                        {t("groups.detail.health.howToFix")}
                    </p>
                    <FixStepsAccordion steps={fixSteps} />
                </div>
            )}
        </div>
    );
}

function MemberDetailSheet({ member, open, onClose }: {
    member: MemberProfile | null; open: boolean; onClose: () => void;
}) {
    const { t } = useTranslation();
    if (!member) return null;
    const initial = member.name?.charAt(0)?.toUpperCase() ?? "?";
    const details = [
        { label: t("groups_members.traits"),       value: member.traits },
        { label: t("groups_members.speech"),        value: member.speechStyle },
        { label: t("groups_members.catchphrases"),  value: member.catchphrases },
        { label: t("groups_members.humor"),         value: member.jokePatterns },
        { label: t("groups_members.botTreatsAs"),   value: member.botAttitude },
    ].filter(d => d.value);

    return (
        <Dialog open={open} onClose={onClose} panelClassName="animate-pop">
            <DialogHeader onClose={onClose}>
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 text-sm font-bold shrink-0">
                        {initial}
                    </div>
                    <div>
                        <DialogTitle>{member.name ?? t("groups_members.unknown")}</DialogTitle>
                        {member.username && (
                            <p className="text-xs text-text-tertiary">@{member.username}</p>
                        )}
                    </div>
                </div>
            </DialogHeader>
            <DialogBody>
                {details.length === 0 ? (
                    <p className="text-sm text-text-tertiary text-center py-4">{t("groups_members.noProfile")}</p>
                ) : (
                    <div className="space-y-3">
                        {details.map(({ label, value }) => (
                            <div key={label}>
                                <p className="text-[10px] font-semibold text-text-tertiary uppercase tracking-widest mb-0.5">{label}</p>
                                <p className="text-sm text-text-primary leading-relaxed">{value}</p>
                            </div>
                        ))}
                    </div>
                )}
            </DialogBody>
        </Dialog>
    );
}

function MembersTab({ query }: {
    query: UseInfiniteQueryResult<InfiniteData<PageDto<MemberProfile>>, Error>;
}) {
    const { t } = useTranslation();
    const { impact } = useHaptics();
    const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = query;
    const [selected, setSelected] = useState<MemberProfile | null>(null);

    const sentinelRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = sentinelRef.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
                    fetchNextPage();
                }
            },
            { threshold: 0.1 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    if (isLoading) return (
        <div className="space-y-1.5">
            {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-14 rounded-3xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
            ))}
        </div>
    );

    const members = data?.pages.flatMap(p => p.content) ?? [];
    const totalElements = data?.pages[0]?.totalElements ?? 0;

    if (members.length === 0) return (
        <div className="text-center py-12">
            <div className="w-12 h-12 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center mx-auto mb-3">
                <Users2 className="w-5 h-5 text-text-tertiary" />
            </div>
            <p className="text-sm font-medium text-text-primary">{t("groups_members.noMembers")}</p>
            <p className="text-xs text-text-tertiary mt-0.5">{t("groups_members.noMembersDesc")}</p>
        </div>
    );

    return (
        <>
            {totalElements > 0 && (
                <p className="text-[11px] text-text-tertiary px-1 mb-2">
                    {t("groupDetail.ofProfiles", { shown: members.length, total: totalElements })}
                </p>
            )}

            <div className="rounded-3xl overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.05] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.06]">
                {members.map((m) => {
                    const initial = m.name?.charAt(0)?.toUpperCase() ?? "?";
                    const hasProfile = m.traits || m.speechStyle || m.catchphrases || m.jokePatterns || m.botAttitude;
                    return (
                        <button
                            key={`${m.groupId}-${m.userId}`}
                            type="button"
                            onClick={() => { impact("light"); setSelected(m); }}
                            className="flex items-center gap-3 w-full px-4 py-3 text-left active:bg-black/[0.04] dark:active:bg-white/[0.05] transition-colors"
                        >
                            <div className="w-9 h-9 rounded-2xl bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 text-xs font-bold shrink-0">
                                {initial}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-text-primary truncate leading-tight">
                                    {m.name ?? t("groups_members.unknown")}
                                </p>
                                {m.username && (
                                    <p className="text-[11px] text-text-tertiary leading-tight">@{m.username}</p>
                                )}
                            </div>
                            {hasProfile && (
                                <div className="flex items-center gap-1 shrink-0">
                                    {m.traits && <Sparkles className="w-3 h-3 text-text-tertiary" />}
                                    {m.speechStyle && <MessageSquare className="w-3 h-3 text-text-tertiary" />}
                                </div>
                            )}
                        </button>
                    );
                })}
            </div>

            <div ref={sentinelRef} className="h-4" />

            {isFetchingNextPage && (
                <div className="flex justify-center py-3">
                    <Loader2 className="w-4 h-4 text-primary-400 animate-spin" />
                </div>
            )}
            {!hasNextPage && members.length >= 10 && (
                <p className="text-center text-[11px] text-text-tertiary py-2">
                    {t("groupDetail.allProfilesLoaded")}
                </p>
            )}

            <MemberDetailSheet member={selected} open={!!selected} onClose={() => setSelected(null)} />
        </>
    );
}

function AdminsTab({ admins, isLoading }: { admins: GroupTelegramAdmin[]; isLoading: boolean }) {
    const { t, i18n } = useTranslation();
    const isRu = i18n.language?.startsWith("ru");

    if (isLoading) return (
        <div className="space-y-1.5">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-14 rounded-3xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
            ))}
        </div>
    );

    return (
        <div className="space-y-3">
            <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-2xl bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20">
                <Info className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                <p className="text-xs text-primary-700 dark:text-primary-300 leading-relaxed">
                    {t("groups.detail.admins.readOnly")}
                </p>
            </div>

            {admins.length === 0 ? (
                <div className="text-center py-10">
                    <Shield className="w-8 h-8 text-text-tertiary mx-auto mb-2" />
                    <p className="text-sm text-text-tertiary">{t("groups.detail.admins.empty")}</p>
                </div>
            ) : (
                <div className="rounded-3xl overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.05] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.06]">
                    {admins.map((admin) => {
                        const isCreator = admin.role === "creator";
                        const synced = formatDistanceToNow(new Date(admin.syncedAt), {
                            addSuffix: true, locale: isRu ? ruLocale : undefined,
                        });
                        return (
                            <div
                                key={admin.telegramUserId}
                                className="flex items-center gap-3 px-4 py-3"
                            >
                                <div className={cn(
                                    "w-9 h-9 rounded-2xl flex items-center justify-center shrink-0",
                                    isCreator ? "bg-primary-100 dark:bg-primary-500/20" : "bg-black/[0.05] dark:bg-white/[0.07]",
                                )}>
                                    {isCreator
                                        ? <Crown className="w-4 h-4 text-primary-500" />
                                        : <Shield className="w-4 h-4 text-text-tertiary" />
                                    }
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-text-primary leading-tight truncate">
                                        {admin.telegramUserId}
                                    </p>
                                    <p className="text-[11px] text-text-tertiary leading-tight">
                                        {t("groups.detail.admins.syncedAt")} {synced}
                                    </p>
                                </div>
                                <span className={cn(
                                    "text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0",
                                    isCreator
                                        ? "bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400"
                                        : "bg-black/[0.05] dark:bg-white/[0.07] text-text-secondary",
                                )}>
                                    {t(`groups.detail.admins.${admin.role}`)}
                                </span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function GroupDetailPage() {
    const { t, i18n } = useTranslation();
    const { groupId: groupIdStr } = Route.useParams();
    const groupId = Number(groupIdStr);

    const [activeTab, setActiveTab] = useState<TabId>("config");
    const [reactivateError, setReactivateError] = useState<string | null>(null);
    const { limitError, handleError: handlePlanError, clear: clearPlanLimit } = usePlanLimit();

    const { data: group, isLoading: loadingGroup } = useGroupDetail(groupId);
    const { data: config, isLoading: loadingConfig } = useGroupConfig(groupId);
    const { data: mood, isLoading: loadingMood } = useGroupMood(groupId);
    const { data: directives, isLoading: loadingDirectives } = useGroupDirectives(groupId);
    const { data: admins, isLoading: loadingAdmins } = useGroupAdmins(groupId);
    const membersQuery = useInfiniteGroupMembers(groupId);
    const updateConfig = useUpdateGroupConfig(groupId);
    const toggleStatus = useToggleGroupStatus(groupId);
    const { impact } = useHaptics();

    const handleConfigSubmit = (data: UpdateGroupConfig) => updateConfig.mutate(data);

    const handleToggleStatus = () => {
        if (!group) return;
        setReactivateError(null);
        impact("medium");
        toggleStatus.mutate(!group.active, {
            onError: (err) => {
                if (err instanceof PlanLimitError) {
                    handlePlanError(err);
                } else if (err instanceof ApiRequestError && err.status === 400) {
                    setReactivateError(err.message);
                    setActiveTab("config");
                } else {
                    toast.error(t("common.notFound"));
                }
            },
        });
    };

    if (loadingGroup) return (
        <div className="space-y-4 animate-in">
            <Skeleton className="h-8 w-48" /><Skeleton className="h-4 w-32" /><Skeleton className="h-64 w-full rounded-2xl" />
        </div>
    );

    if (!group) return (
        <EmptyState icon={<Users2 className="w-6 h-6" />} title={t("groups.detail.notFound")} description={t("groups.detail.notFoundDesc")} />
    );

    const energyPercent = Math.max(0, Math.min(100, group.energy));
    const energyColor = energyPercent >= 60 ? "bg-success" : energyPercent >= 30 ? "bg-warning" : "bg-danger";
    const healthStatus = group.onboardingStatus ?? "pending";
    const showHealthWarning = group.active && (healthStatus === "warning" || healthStatus === "blocked");

    return (
        <div className="animate-in">
            {/* Mobile header */}
            <div className="lg:hidden mb-3">
                <div className="flex items-center gap-2 mb-2">
                    <Link to="/groups">
                        <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary active:scale-90 transition-all shrink-0">
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <div className="text-base font-bold text-text-primary truncate leading-tight">{group.title}</div>
                    </div>
                    <Button variant={group.active ? "danger" : "secondary"} size="sm" onClick={handleToggleStatus} loading={toggleStatus.isPending}>
                        {group.active ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
                        {group.active ? t("groups.detail.deactivate") : t("groups.detail.activate")}
                    </Button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={group.active ? "success" : "neutral"} dot>
                        {group.active ? t("groups.detail.active") : t("groups.detail.inactive")}
                    </Badge>
                    <MoodBadge mood={group.currentMood} />
                    <Badge variant="default">{group.memberCount} {t("common.members")}</Badge>
                </div>
            </div>

            {/* Desktop header */}
            <div className="hidden lg:block mb-4">
                <Link to="/groups"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /> {t("common.backToGroups")}</Button></Link>
            </div>
            <div className="hidden lg:block">
                <PageHeader title={group.title} description={`ID: ${group.groupId}`} action={
                    <Button variant={group.active ? "danger" : "secondary"} size="sm" onClick={handleToggleStatus} loading={toggleStatus.isPending}>
                        {group.active ? <><PowerOff className="w-4 h-4" /> {t("groups.detail.deactivate")}</> : <><Power className="w-4 h-4" /> {t("groups.detail.activate")}</>}
                    </Button>
                } />
                <div className="flex items-center gap-2 mb-5 flex-wrap">
                    <Badge variant={group.active ? "success" : "neutral"} dot>{group.active ? t("groups.detail.active") : t("groups.detail.inactive")}</Badge>
                    <MoodBadge mood={group.currentMood} />
                    <Badge variant="default">{group.memberCount} {t("common.members")}</Badge>
                    {group.lastActiveAt && (
                        <span className="text-[11px] text-text-tertiary">
                            {formatDistanceToNow(new Date(group.lastActiveAt), {addSuffix: true, ...(i18n.language === "ru" ? {locale: ruLocale} : {})})}
                        </span>
                    )}
                </div>
            </div>

            {reactivateError && (
                <div className="flex items-start gap-3 p-4 rounded-2xl bg-danger-light dark:bg-danger/10 border border-danger/30 mb-5 animate-in">
                    <XCircle className="w-5 h-5 text-danger shrink-0 mt-0.5" />
                    <div>
                        <div className="text-sm font-semibold text-danger">{t("groups.detail.cannotActivate")}</div>
                        <p className="text-xs text-text-secondary mt-0.5">{reactivateError}</p>
                    </div>
                </div>
            )}

            {showHealthWarning && !reactivateError && (
                <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-warning-light dark:bg-warning/10 border border-warning/25 mb-5 animate-in">
                    <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-text-primary">{t("groups.detail.healthWarningTitle")}</div>
                    </div>
                    <button onClick={() => setActiveTab("config")} className="text-xs font-semibold text-warning shrink-0">
                        {t("groups.detail.view")}
                    </button>
                </div>
            )}

            {/* Tab bar */}
            <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-5 animate-in stagger-1 overflow-x-auto scrollbar-none">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => { impact(); setActiveTab(tab.id); if (tab.id !== "config") setReactivateError(null); }}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-full text-sm font-medium transition-all duration-200 shrink-0 whitespace-nowrap",
                            activeTab === tab.id ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary hover:text-text-secondary",
                        )}
                    >
                        <tab.icon size={16} weight={activeTab === tab.id ? "BoldDuotone" : "LineDuotone"} />
                        <span className="hidden sm:inline">{t(tab.labelKey)}</span>
                    </button>
                ))}
            </div>

            {/* Tab content */}
            <div className="animate-in">
                {activeTab === "config" && (
                    <div className="space-y-6">
                        {/* Status + Mood inline row */}
                        <div>
                            <SectionLabel label={t("groups.detail.config.botMood")} />
                            <ListGroup>
                                {loadingMood ? (
                                    <div className="px-4 py-3 flex items-center gap-3">
                                        <Skeleton className="h-6 w-20 rounded-full" />
                                        <Skeleton className="h-2 flex-1 rounded-full" />
                                    </div>
                                ) : mood ? (
                                    <ListRow
                                        label=""
                                        right={
                                            <div className="flex items-center gap-2 text-[11px] text-text-tertiary">
                                                <Zap className="w-3 h-3 text-primary-400" />
                                                <span className="font-semibold text-text-primary">{mood.energy}</span>
                                                <span>/100</span>
                                            </div>
                                        }
                                    />
                                ) : null}
                                {mood && (
                                    <div className="px-4 py-2.5 flex items-center gap-3">
                                        <MoodBadge mood={mood.mood} />
                                        <div className="flex-1 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                                            <div className={cn("h-full rounded-full transition-all duration-700", energyColor)} style={{ width: `${energyPercent}%` }} />
                                        </div>
                                    </div>
                                )}
                                {mood?.reason && (
                                    <div className="px-4 py-2.5">
                                        <p className="text-xs text-text-secondary italic">"{mood.reason}"</p>
                                    </div>
                                )}
                            </ListGroup>
                        </div>

                        {/* Health */}
                        <div>
                            <SectionLabel label={t("groups.detail.health.title")} />
                            <HealthSection
                                groupId={groupId}
                                onboardingStatus={healthStatus}
                                lastVerifiedAt={group.lastVerifiedAt}
                                fixSteps={(group as any).fixSteps}
                            />
                        </div>

                        {/* Config form */}
                        <div>
                            <SectionLabel label={t("groups.detail.tabs.config")} />
                            <GroupConfigForm
                                config={config}
                                isLoading={loadingConfig}
                                onSubmit={handleConfigSubmit}
                                saving={updateConfig.isPending}
                            />
                        </div>
                    </div>
                )}

                {activeTab === "directives" && <DirectiveList directives={directives} isLoading={loadingDirectives} />}
                {activeTab === "members" && <MembersTab query={membersQuery} />}
                {activeTab === "admins" && <AdminsTab admins={admins ?? []} isLoading={loadingAdmins} />}
            </div>

            <PlanLimitDialog
                open={!!limitError} onClose={clearPlanLimit}
                limitType={limitError?.limitType as any ?? null}
                currentPlan={limitError?.currentPlan ?? "FREE"}
                requiredPlan={limitError?.requiredPlan ?? "PRO"}
            />
        </div>
    );
}