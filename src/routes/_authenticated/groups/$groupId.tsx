import {createFileRoute, Link} from "@tanstack/react-router";
import { SettingsMinimalistic, Notes, UserRounded, ShieldUser } from "@solar-icons/react";
import {useState} from "react";
import {formatDistanceToNow} from "date-fns";
import {ru as ruLocale} from "date-fns/locale/ru";
import {
    ArrowLeft,
    Power,
    PowerOff,
    Zap,
    Users2,
    RefreshCw,
    CheckCircle2,
    AlertTriangle,
    XCircle,
    Clock,
    Crown,
    Shield,
    Info,
} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {PageHeader} from "@/components/ui/page-header";
import {Skeleton} from "@/components/ui/skeleton";
import {EmptyState} from "@/components/ui/empty-state";
import {MoodBadge, GroupConfigForm, DirectiveList} from "@/components/groups";
import {FixStepsAccordion} from "@/components/bots/fix-steps-accordion";
import {
    useGroupDetail,
    useGroupConfig,
    useUpdateGroupConfig,
    useGroupMood,
    useGroupDirectives,
    useInfiniteGroupMembers,
    useToggleGroupStatus,
    useVerifyGroup,
    usePlanLimit,
    useGroupAdmins,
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
import {useRef, useEffect, useCallback} from "react";
import {User, MessageSquare, Sparkles, Loader2} from "lucide-react";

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
type HealthStatusCfg = {
    icon: React.ElementType;
    iconClass: string;
    labelKey: string;
    bg: string;
    border: string;
};
const statusConfig: Record<HealthStatusKey, HealthStatusCfg> = {
    healthy: {
        icon: CheckCircle2,
        iconClass: "text-success",
        labelKey: "groups.detail.health.status.healthy",
        bg: "bg-success-light dark:bg-success/10",
        border: "border-success/30",
    },
    warning: {
        icon: AlertTriangle,
        iconClass: "text-warning",
        labelKey: "groups.detail.health.status.warning",
        bg: "bg-warning-light dark:bg-warning/10",
        border: "border-warning/30",
    },
    blocked: {
        icon: XCircle,
        iconClass: "text-danger",
        labelKey: "groups.detail.health.status.blocked",
        bg: "bg-danger-light dark:bg-danger/10",
        border: "border-danger/30",
    },
    pending: {
        icon: Clock,
        iconClass: "text-text-tertiary",
        labelKey: "groups.detail.health.status.pending",
        bg: "bg-black/[0.03] dark:bg-white/[0.04]",
        border: "border-border-subtle",
    },
};

function SectionTitle({ label }: { label: string }) {
    return (
        <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-3">
            {label}
        </p>
    );
}

function RowDivider() {
    return <div className="h-px bg-black/[0.05] dark:bg-white/[0.06] mx-1" />;
}

function HealthSection({
                           groupId,
                           onboardingStatus,
                           lastVerifiedAt,
                           fixSteps: initialFixSteps,
                       }: {
    groupId: number;
    onboardingStatus: OnboardingStatus;
    lastVerifiedAt?: string | null;
    fixSteps?: string[];
}) {
    const { t, i18n } = useTranslation();
    const verify = useVerifyGroup(groupId);
    const [verifyResult, setVerifyResult] = useState<GroupVerifyResponse | null>(null);

    const status = verifyResult?.status ?? onboardingStatus;
    const fixSteps = verifyResult?.fixSteps ?? initialFixSteps ?? [];
    const checkedAt = verifyResult?.checkedAt ?? lastVerifiedAt;

    const friendlyNotes: Record<HealthStatusKey, string | null> = {
        healthy:  null,
        warning:  t("groups.detail.health.notes.warning"),
        blocked:  t("groups.detail.health.notes.blocked"),
        pending:  null,
    };
    const notes = friendlyNotes[(status as HealthStatusKey) in friendlyNotes ? (status as HealthStatusKey) : "pending"];

    const cfg: HealthStatusCfg = statusConfig[(status as HealthStatusKey) in statusConfig ? (status as HealthStatusKey) : "pending"];
    const StatusIcon = cfg.icon;

    const handleVerify = () => {
        verify.mutate(undefined, {
            onSuccess: (data) => {
                setVerifyResult(data);
                if (data.status === "healthy") {
                    toast.success(t("groups.detail.health.toastHealthy"));
                } else {
                    toast.warning(t("groups.detail.health.toastWarning"));
                }
            },
        });
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
                <SectionTitle label={t("groups.detail.health.title")} />
                <Button
                    size="sm"
                    variant="secondary"
                    onClick={handleVerify}
                    loading={verify.isPending}
                    disabled={verify.isPending || onboardingStatus === "pending"}
                >
                    <RefreshCw className="w-3.5 h-3.5" />
                    {t("groupDetail.recheckBtn")}
                </Button>
            </div>

            <div className={cn(
                "flex items-start gap-3 p-4 rounded-2xl border",
                cfg.bg, cfg.border,
            )}>
                <StatusIcon className={cn("w-5 h-5 shrink-0 mt-0.5", cfg.iconClass)} />
                <div className="min-w-0">
                    <div className="text-sm font-semibold text-text-primary">{t(cfg.labelKey)}</div>
                    {notes && (
                        <p className="text-xs text-text-secondary mt-1 leading-relaxed">{notes}</p>
                    )}
                </div>
            </div>

            {checkedAt && (
                <p className="text-[11px] text-text-tertiary px-1">
                    {t("groupDetail.lastCheckedDate")}{" "}
                    {formatDistanceToNow(new Date(checkedAt), {addSuffix: true, ...(i18n.language === "ru" ? {locale: ruLocale} : {})})}
                </p>
            )}
            {!checkedAt && onboardingStatus === "pending" && (
                <p className="text-xs text-text-tertiary px-1">
                    {t("groups.detail.health.addBotNote")}
                </p>
            )}

            {(status === "warning" || status === "blocked") && fixSteps.length > 0 && (
                <div>
                    <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-3">
                        {t("groups.detail.health.howToFix")}
                    </p>
                    <FixStepsAccordion steps={fixSteps} />
                </div>
            )}

            {status === "healthy" && (
                <div className="flex items-center justify-center gap-2 py-4 text-sm text-success">
                    <CheckCircle2 className="w-5 h-5" />
                    <span>{t("groups.detail.health.allGood")}</span>
                </div>
            )}
        </div>
    );
}

function AdminsTab({ admins, isLoading }: { admins: GroupTelegramAdmin[]; isLoading: boolean }) {
    const { t, i18n } = useTranslation();
    const isRu = i18n.language?.startsWith("ru");

    if (isLoading) return (
        <div className="space-y-2">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-16 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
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
                    <div className="w-12 h-12 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center mx-auto mb-3">
                        <Shield className="w-5 h-5 text-text-tertiary" />
                    </div>
                    <p className="text-sm text-text-tertiary">{t("groups.detail.admins.empty")}</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {admins.map((admin) => {
                        const isCreator = admin.role === "creator";
                        const synced = formatDistanceToNow(new Date(admin.syncedAt), {
                            addSuffix: true,
                            locale: isRu ? ruLocale : undefined,
                        });
                        return (
                            <div
                                key={admin.telegramUserId}
                                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.07]"
                            >
                                <div className={cn(
                                    "w-10 h-10 rounded-full flex items-center justify-center shrink-0",
                                    isCreator
                                        ? "bg-primary-100 dark:bg-primary-500/20"
                                        : "bg-black/[0.05] dark:bg-white/[0.07]",
                                )}>
                                    {isCreator
                                        ? <Crown className="w-4 h-4 text-primary-500" />
                                        : <Shield className="w-4 h-4 text-text-tertiary" />
                                    }
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-text-primary">
                                        {admin.telegramUserId}
                                    </p>
                                    <p className="text-[11px] text-text-tertiary">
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

function MembersTab({ query }: {
    query: UseInfiniteQueryResult<InfiniteData<PageDto<MemberProfile>>, Error>;
}) {
    const { t } = useTranslation();
    const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = query;
    const scrollRef = useRef<HTMLDivElement>(null);

    const handleScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 100 && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    if (isLoading) return (
        <div className="space-y-2">
            {[1, 2, 3].map(i => (
                <div key={i} className="h-16 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
            ))}
        </div>
    );

    const members = data?.pages.flatMap((p) => p.content) ?? [];
    const totalElements = data?.pages[0]?.totalElements ?? 0;

    if (members.length === 0) return (
        <div className="text-center py-12">
            <div className="w-12 h-12 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center mx-auto mb-3">
                <User className="w-5 h-5 text-text-tertiary" />
            </div>
            <p className="text-sm font-medium text-text-primary">{t("groups_members.noMembers")}</p>
            <p className="text-xs text-text-tertiary mt-0.5">{t("groups_members.noMembersDesc")}</p>
        </div>
    );

    return (
        <div>
            {totalElements > 0 && (
                <p className="text-[11px] text-text-tertiary px-1 mb-3">
                    {t("groupDetail.ofProfiles", { shown: members.length, total: totalElements })}
                </p>
            )}
            <div ref={scrollRef} className="space-y-2">
                {members.map((m) => (
                    <MemberRow key={`${m.groupId}-${m.userId}`} member={m} />
                ))}
                {isFetchingNextPage && (
                    <div className="flex items-center justify-center py-4">
                        <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                    </div>
                )}
                {!hasNextPage && members.length > 0 && (
                    <p className="text-center text-[11px] text-text-tertiary py-3">
                        {t("groupDetail.allProfilesLoaded")}
                    </p>
                )}
            </div>
        </div>
    );
}

function MemberRow({ member }: { member: MemberProfile }) {
    const { t } = useTranslation();
    const initial = member.name?.charAt(0)?.toUpperCase() ?? "?";
    const hasDetails = member.traits || member.speechStyle || member.catchphrases || member.jokePatterns || member.botAttitude;

    return (
        <div className="px-4 py-3 rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.07]">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary-50 dark:bg-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 text-xs font-bold shrink-0">
                    {initial}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">
                        {member.name ?? t("groups_members.unknown")}
                    </p>
                    {member.username && (
                        <p className="text-[11px] text-text-tertiary">@{member.username}</p>
                    )}
                </div>
            </div>
            {hasDetails && (
                <div className="mt-3 space-y-1.5 pl-12">
                    {member.traits && (
                        <MemberDetail icon={<Sparkles className="w-3 h-3" />} label={t("groups_members.traits")} value={member.traits} />
                    )}
                    {member.speechStyle && (
                        <MemberDetail icon={<MessageSquare className="w-3 h-3" />} label={t("groups_members.speech")} value={member.speechStyle} />
                    )}
                    {member.catchphrases && (
                        <MemberDetail label={t("groups_members.catchphrases")} value={member.catchphrases} />
                    )}
                    {member.jokePatterns && (
                        <MemberDetail label={t("groups_members.humor")} value={member.jokePatterns} />
                    )}
                    {member.botAttitude && (
                        <MemberDetail label={t("groups_members.botTreatsAs")} value={member.botAttitude} />
                    )}
                </div>
            )}
        </div>
    );
}

function MemberDetail({ icon, label, value }: { icon?: React.ReactNode; label: string; value: string }) {
    return (
        <div className="flex gap-2 text-xs">
            <span className="text-text-tertiary shrink-0 flex items-center gap-1 w-20">
                {icon}
                {label}
            </span>
            <span className="text-text-secondary">{value}</span>
        </div>
    );
}

function GroupDetailPage() {
    const { t, i18n } = useTranslation();
    const {groupId: groupIdStr} = Route.useParams();
    const groupId = Number(groupIdStr);

    const [activeTab, setActiveTab] = useState<TabId>("config");
    const [reactivateError, setReactivateError] = useState<string | null>(null);
    const { limitError, handleError: handlePlanError, clear: clearPlanLimit } = usePlanLimit();

    const {data: group, isLoading: loadingGroup} = useGroupDetail(groupId);
    const {data: config, isLoading: loadingConfig} = useGroupConfig(groupId);
    const {data: mood, isLoading: loadingMood} = useGroupMood(groupId);
    const {data: directives, isLoading: loadingDirectives} = useGroupDirectives(groupId);
    const {data: admins, isLoading: loadingAdmins} = useGroupAdmins(groupId);
    const membersQuery = useInfiniteGroupMembers(groupId);
    const updateConfig = useUpdateGroupConfig(groupId);
    const toggleStatus = useToggleGroupStatus(groupId);
    const {impact} = useHaptics();

    const handleConfigSubmit = (data: UpdateGroupConfig) => {
        updateConfig.mutate(data);
    };

    const handleToggleStatus = () => {
        if (!group) return;
        setReactivateError(null);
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

    if (loadingGroup) {
        return (
            <div className="space-y-4 animate-in">
                <Skeleton className="h-8 w-48"/>
                <Skeleton className="h-4 w-32"/>
                <Skeleton className="h-64 w-full rounded-2xl"/>
            </div>
        );
    }

    if (!group) {
        return (
            <EmptyState
                icon={<Users2 className="w-6 h-6"/>}
                title={t("groups.detail.notFound")}
                description={t("groups.detail.notFoundDesc")}
            />
        );
    }

    const energyPercent = Math.max(0, Math.min(100, group.energy));
    const energyColor =
        energyPercent >= 60 ? "bg-success"
            : energyPercent >= 30 ? "bg-warning"
                : "bg-danger";

    const healthStatus = group.onboardingStatus ?? "pending";
    const showHealthWarning = group.active && (healthStatus === "warning" || healthStatus === "blocked");

    return (
        <div className="animate-in">
            {/* Mobile header */}
            <div className="lg:hidden mb-3">
                <div className="flex items-center gap-2 mb-2">
                    <Link to="/groups">
                        <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0">
                            <ArrowLeft className="w-4 h-4"/>
                        </button>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <div className="text-base font-bold text-text-primary truncate leading-tight">{group.title}</div>
                    </div>
                    <Button
                        variant={group.active ? "danger" : "secondary"}
                        size="sm"
                        onClick={handleToggleStatus}
                        loading={toggleStatus.isPending}
                    >
                        {group.active ? <PowerOff className="w-3.5 h-3.5"/> : <Power className="w-3.5 h-3.5"/>}
                        {group.active ? t("groups.detail.deactivate") : t("groups.detail.activate")}
                    </Button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={group.active ? "success" : "neutral"} dot>
                        {group.active ? t("groups.detail.active") : t("groups.detail.inactive")}
                    </Badge>
                    <MoodBadge mood={group.currentMood}/>
                    <Badge variant="default">
                        {group.memberCount} {t("common.members")}
                    </Badge>
                </div>
            </div>

            {/* Desktop header */}
            <div className="hidden lg:block mb-4">
                <Link to="/groups">
                    <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4"/> {t("common.backToGroups")}</Button>
                </Link>
            </div>
            <div className="hidden lg:block">
                <PageHeader
                    title={group.title}
                    description={`ID: ${group.groupId}`}
                    action={
                        <Button
                            variant={group.active ? "danger" : "secondary"}
                            size="sm"
                            onClick={handleToggleStatus}
                            loading={toggleStatus.isPending}
                        >
                            {group.active ? <><PowerOff className="w-4 h-4"/> {t("groups.detail.deactivate")}</> : <><Power className="w-4 h-4"/> {t("groups.detail.activate")}</>}
                        </Button>
                    }
                />
                <div className="flex items-center gap-2 mb-5 flex-wrap">
                    <Badge variant={group.active ? "success" : "neutral"} dot>
                        {group.active ? t("groups.detail.active") : t("groups.detail.inactive")}
                    </Badge>
                    <MoodBadge mood={group.currentMood}/>
                    <Badge variant="default">
                        {group.memberCount} {t("common.members")}
                    </Badge>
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
                <div className="flex items-center gap-3 p-4 rounded-2xl bg-warning-light dark:bg-warning/10 border border-warning/30 mb-5 animate-in">
                    <AlertTriangle className="w-4 h-4 text-warning shrink-0" />
                    <div className="flex-1 min-w-0">
                        <div className="text-sm font-medium text-text-primary">{t("groups.detail.healthWarningTitle")}</div>
                        <div className="text-xs text-text-secondary mt-0.5">{t("groups.detail.healthWarningDesc")}</div>
                    </div>
                    <button
                        onClick={() => setActiveTab("config")}
                        className="text-xs font-semibold text-warning shrink-0"
                    >
                        {t("groups.detail.view")}
                    </button>
                </div>
            )}

            {/* Tab bar */}
            <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-4 animate-in stagger-1 overflow-x-auto scrollbar-none">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => {
                            impact();
                            setActiveTab(tab.id);
                            if (tab.id !== "config") setReactivateError(null);
                        }}
                        className={cn(
                            "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-full text-sm font-medium transition-all duration-200 shrink-0 whitespace-nowrap",
                            activeTab === tab.id
                                ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                                : "text-text-tertiary hover:text-text-secondary",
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
                        {/* Mood section */}
                        <div>
                            <SectionTitle label={t("groups.detail.config.botMood")} />
                            {loadingMood ? (
                                <div className="space-y-2 px-1">
                                    <Skeleton className="h-5 w-28"/>
                                    <Skeleton className="h-2 w-full rounded-full"/>
                                </div>
                            ) : mood ? (
                                <div className="space-y-3 px-1">
                                    <div className="flex items-center gap-3">
                                        <MoodBadge mood={mood.mood}/>
                                        <div className="flex items-center gap-1.5 text-sm">
                                            <Zap className="w-3.5 h-3.5 text-primary-400"/>
                                            <span className="text-text-tertiary text-xs">{t("groupDetail.energy")}</span>
                                            <span className="font-semibold text-text-primary">{mood.energy}</span>
                                            <span className="text-text-tertiary">/100</span>
                                        </div>
                                    </div>
                                    <div className="h-2 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                                        <div
                                            className={cn("h-full rounded-full transition-all duration-700", energyColor)}
                                            style={{width: `${energyPercent}%`}}
                                        />
                                    </div>
                                    {mood.reason && (
                                        <p className="text-xs text-text-secondary italic">"{mood.reason}"</p>
                                    )}
                                    <p className="text-[10px] text-text-tertiary">
                                        {t("groups.detail.config.updated")}{" "}
                                        {formatDistanceToNow(new Date(mood.updatedAt), {addSuffix: true, ...(i18n.language === "ru" ? {locale: ruLocale} : {})})}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-sm text-text-tertiary px-1">{t("groups.detail.config.noMoodData")}</p>
                            )}
                        </div>

                        <RowDivider />

                        {/* Health section */}
                        <HealthSection
                            groupId={groupId}
                            onboardingStatus={healthStatus}
                            lastVerifiedAt={group.lastVerifiedAt}
                            fixSteps={(group as any).fixSteps}
                        />

                        <RowDivider />

                        {/* Settings form */}
                        <div>
                            <SectionTitle label={t("groups.detail.tabs.config")} />
                            <GroupConfigForm
                                config={config}
                                isLoading={loadingConfig}
                                onSubmit={handleConfigSubmit}
                                saving={updateConfig.isPending}
                            />
                        </div>
                    </div>
                )}

                {activeTab === "directives" && (
                    <DirectiveList directives={directives} isLoading={loadingDirectives}/>
                )}

                {activeTab === "members" && (
                    <MembersTab query={membersQuery} />
                )}

                {activeTab === "admins" && (
                    <AdminsTab admins={admins ?? []} isLoading={loadingAdmins} />
                )}
            </div>

            <PlanLimitDialog
                open={!!limitError}
                onClose={clearPlanLimit}
                limitType={limitError?.limitType as any ?? null}
                currentPlan={limitError?.currentPlan ?? "FREE"}
                requiredPlan={limitError?.requiredPlan ?? "PRO"}
            />
        </div>
    );
}