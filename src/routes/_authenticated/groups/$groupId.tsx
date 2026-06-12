import {createFileRoute, Link} from "@tanstack/react-router";
import { SettingsMinimalistic, Notes, UserRounded, ShieldUser } from "@solar-icons/react";
import {useState, useRef, useEffect} from "react";
import {formatDistanceToNow} from "date-fns";
import {ru as ruLocale} from "date-fns/locale/ru";
import {
    ArrowLeft, Power, PowerOff, Users2, ChevronRight,
    RefreshCw, CheckCircle2, AlertTriangle, XCircle,
    Clock, Crown, Shield, Info, Sparkles,
} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/skeleton";
import {EmptyState} from "@/components/ui/empty-state";
import {Card} from "@/components/ui/card";
import {GroupConfigForm, DirectiveList, GroupToolSettingsPanel} from "@/components/groups";
import {FixStepsAccordion} from "@/components/bots/fix-steps-accordion";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
    useGroupDetail, useGroupConfig, useUpdateGroupConfig,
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
    return <p className="zk-overline text-zk-tertiary px-1 mb-2">{label}</p>;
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
    const badgeVariant: "success" | "warning" | "danger" | "neutral" =
        status === "healthy" ? "success" : status === "warning" ? "warning" : status === "blocked" ? "danger" : "neutral";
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
            <Card>
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        {/* Status as the semantic dot+tint pattern (§5) */}
                        <Badge variant={badgeVariant} dot>{t(cfg.labelKey)}</Badge>
                        {(checkedAt || onboardingStatus === "pending") && (
                            <p className="text-zk-caption text-zk-tertiary mt-2 leading-snug">
                                {checkedAt
                                    ? `${t("groupDetail.lastCheckedDate")} ${formatDistanceToNow(new Date(checkedAt), {addSuffix: true, ...(i18n.language === "ru" ? {locale: ruLocale} : {})})}`
                                    : t("groups.detail.health.addBotNote")}
                            </p>
                        )}
                    </div>
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleVerify}
                        loading={verify.isPending}
                        disabled={onboardingStatus === "pending"}
                        className="shrink-0"
                    >
                        {!verify.isPending && <RefreshCw className="w-3.5 h-3.5" />}
                        {t("groupDetail.recheckBtn")}
                    </Button>
                </div>
            </Card>

            {needsFix && fixSteps.length > 0 && (
                <div>
                    <p className="zk-overline text-zk-tertiary px-1 mb-2">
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
        { label: t("groups_members.traits"), value: member.traits },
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
                    const hasProfile = !!m.traits;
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
    const [showDeactivate, setShowDeactivate] = useState(false);
    const { limitError, handleError: handlePlanError, clear: clearPlanLimit } = usePlanLimit();

    const { data: group, isLoading: loadingGroup } = useGroupDetail(groupId);
    const { data: config, isLoading: loadingConfig } = useGroupConfig(groupId);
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

    const healthStatus = group.onboardingStatus ?? "pending";
    const showHealthWarning = group.active && (healthStatus === "warning" || healthStatus === "blocked");

    return (
        <div className="animate-in">
            {/* Mobile header — back is Telegram's native BackButton (§10.3), no custom chevron */}
            <div className="lg:hidden mb-4">
                <h1 className="text-zk-title text-zk font-display truncate">{group.title}</h1>
                <div className="flex items-center gap-1.5 flex-wrap mt-1.5">
                    <Badge variant={group.active ? "success" : "neutral"} dot>
                        {group.active ? t("groups.detail.active") : t("groups.detail.inactive")}
                    </Badge>
                    <Badge variant="default">{group.memberCount} {t("common.members")}</Badge>
                    {group.lastActiveAt && (
                        <span className="text-zk-caption text-zk-tertiary">
                            {formatDistanceToNow(new Date(group.lastActiveAt), {addSuffix: true, ...(i18n.language === "ru" ? {locale: ruLocale} : {})})}
                        </span>
                    )}
                </div>
            </div>

            {/* Desktop header — keeps a back link (no Telegram BackButton on web) */}
            <div className="hidden lg:block mb-4">
                <Link to="/groups"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /> {t("common.backToGroups")}</Button></Link>
            </div>
            <div className="hidden lg:block mb-5">
                <h1 className="text-zk-title text-zk font-display">{group.title}</h1>
                <p className="text-zk-caption text-zk-tertiary mt-1">ID: {group.groupId}</p>
                <div className="flex items-center gap-2 mt-3 flex-wrap">
                    <Badge variant={group.active ? "success" : "neutral"} dot>{group.active ? t("groups.detail.active") : t("groups.detail.inactive")}</Badge>
                    <Badge variant="default">{group.memberCount} {t("common.members")}</Badge>
                    {group.lastActiveAt && (
                        <span className="text-zk-caption text-zk-tertiary">
                            {formatDistanceToNow(new Date(group.lastActiveAt), {addSuffix: true, ...(i18n.language === "ru" ? {locale: ruLocale} : {})})}
                        </span>
                    )}
                </div>
            </div>

            {/* Inactive → reactivate is the primary desired action, kept prominent up top */}
            {!group.active && !reactivateError && (
                <Card className="flex items-center gap-3 mb-5">
                    <div className="flex-1 min-w-0">
                        <p className="text-zk-body-md text-zk">{t("groups.detail.inactiveTitle")}</p>
                        <p className="text-zk-caption text-zk-tertiary mt-0.5">{t("groups.detail.inactiveDesc")}</p>
                    </div>
                    <Button variant="primary" size="sm" onClick={handleToggleStatus} loading={toggleStatus.isPending} className="shrink-0">
                        <Power className="w-3.5 h-3.5" />
                        {t("groups.detail.activate")}
                    </Button>
                </Card>
            )}

            {reactivateError && (
                <div className="flex items-start gap-3 p-4 rounded-zk-lg bg-zk-danger-tint border border-zk-danger/30 mb-5">
                    <XCircle className="w-5 h-5 text-zk-danger shrink-0 mt-0.5" />
                    <div>
                        <div className="text-zk-body-md text-zk-danger">{t("groups.detail.cannotActivate")}</div>
                        <p className="text-zk-caption text-zk-secondary mt-0.5">{reactivateError}</p>
                    </div>
                </div>
            )}

            {showHealthWarning && !reactivateError && (
                <div className="flex items-center gap-3 p-3.5 rounded-zk-lg bg-zk-warning-tint border border-zk-warning/25 mb-5">
                    <AlertTriangle className="w-4 h-4 text-zk-warning shrink-0" />
                    <p className="flex-1 min-w-0 text-zk-caption text-zk font-medium">{t("groups.detail.healthWarningTitle")}</p>
                    <button onClick={() => setActiveTab("config")} className="shrink-0 inline-flex items-center gap-1 text-zk-caption font-semibold text-zk-warning active:opacity-70">
                        {t("groups.detail.view")}
                        <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                </div>
            )}

            {/* Sub-tabs — always labeled; scrolls horizontally if they don't fit (§10.3, §5) */}
            <div className="flex gap-1 p-1 rounded-zk-xl bg-black/[0.04] dark:bg-white/[0.06] mb-5 overflow-x-auto scrollbar-none">
                {tabs.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => { impact(); setActiveTab(tab.id); if (tab.id !== "config") setReactivateError(null); }}
                            className={cn(
                                "flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-full text-zk-caption font-semibold transition-all duration-200 shrink-0 whitespace-nowrap zk-focus-ring",
                                active ? "bg-zk-elevated text-zk-accent shadow-[var(--elevation-sm)]" : "text-zk-tertiary",
                            )}
                        >
                            <tab.icon size={18} weight={active ? "BoldDuotone" : "LineDuotone"} />
                            {t(tab.labelKey)}
                        </button>
                    );
                })}
            </div>

            {/* Tab content */}
            <div className="animate-in">
                {activeTab === "config" && (
                    <div className="space-y-6">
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

                        {/* Tool settings */}
                        <div>
                            <SectionLabel label={t("tools.title")} />
                            <GroupToolSettingsPanel groupId={groupId} />
                        </div>
                    </div>
                )}

                {activeTab === "directives" && <DirectiveList directives={directives} isLoading={loadingDirectives} />}
                {activeTab === "members" && <MembersTab query={membersQuery} />}
                {activeTab === "admins" && <AdminsTab admins={admins ?? []} isLoading={loadingAdmins} />}
            </div>

            {/* Danger zone — only in the settings tab, at the bottom, separated (§10.3) */}
            {activeTab === "config" && group.active && (
                <div className="mt-8">
                    <SectionLabel label={t("groups.detail.dangerZone")} />
                    <Card className="border-zk-danger/30">
                        <div className="flex items-center justify-between gap-3">
                            <div className="min-w-0">
                                <p className="text-zk-body-md text-zk">{t("groups.detail.deactivateTitle")}</p>
                                <p className="text-zk-caption text-zk-tertiary mt-0.5">{t("groups.detail.deactivateRowDesc")}</p>
                            </div>
                            <Button variant="danger" size="sm" onClick={() => { impact("light"); setShowDeactivate(true); }} className="shrink-0">
                                <PowerOff className="w-3.5 h-3.5" />
                                {t("groups.detail.deactivate")}
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Confirmation sheet — destructive action never fires on first tap (§10.3) */}
            <Dialog open={showDeactivate} onClose={() => setShowDeactivate(false)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setShowDeactivate(false)}>
                    <DialogTitle>{t("groups.detail.deactivateConfirmTitle")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <DialogDescription>{t("groups.detail.deactivateConfirmDesc", { title: group.title })}</DialogDescription>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" size="sm" onClick={() => setShowDeactivate(false)}>{t("common.cancel")}</Button>
                    <Button variant="danger" size="sm" loading={toggleStatus.isPending}
                            onClick={() => { handleToggleStatus(); setShowDeactivate(false); }}>
                        {t("groups.detail.deactivateConfirmBtn")}
                    </Button>
                </DialogFooter>
            </Dialog>

            <PlanLimitDialog
                open={!!limitError} onClose={clearPlanLimit}
                limitType={limitError?.limitType as any ?? null}
                currentPlan={limitError?.currentPlan ?? "FREE"}
                requiredPlan={limitError?.requiredPlan ?? "PRO"}
            />
        </div>
    );
}