import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { MessageSquare, Users2, Zap } from "lucide-react";
import { UsersGroupRounded } from "@solar-icons/react";
import { useTranslation } from "react-i18next";
import WebApp from "@twa-dev/sdk";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { Button } from "@/components/ui/button";
import { GroupCard } from "@/components/groups";
import { useGroups, useTabTransition } from "@/hooks";
import { useHaptics } from "@/hooks/use-haptics.ts";
import type { GroupSummary } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/groups/")({
    component: GroupsPage,
});

const PAGE_SIZE = 10;

/** Connect-a-group deep link — opens Telegram's "add bot to group" flow. */
const CONNECT_LINK = "https://t.me/zyrakbot?startgroup=true";

function GroupsEmptyState() {
    const { t } = useTranslation();
    const { impact } = useHaptics();

    const connect = () => {
        impact("medium");
        try {
            WebApp.openTelegramLink(CONNECT_LINK);
        } catch {
            window.open(CONNECT_LINK, "_blank", "noopener,noreferrer");
        }
    };

    const steps = [
        { icon: MessageSquare, text: t("groups.empty.step1") },
        { icon: Users2, text: t("groups.empty.step2") },
        { icon: Zap, text: t("groups.empty.step3") },
    ];

    return (
        <div>
            <EmptyState
                icon={<UsersGroupRounded size={26} weight="BoldDuotone" />}
                title={t("groups.empty.title")}
                description={t("groups.empty.desc")}
                action={{ label: t("groups.empty.connect"), onClick: connect }}
                className="py-10"
            />
            <div className="zk-card p-5 text-left space-y-3">
                <p className="zk-overline text-zk-tertiary">{t("groups.empty.howItWorks")}</p>
                {steps.map(({ icon: Icon, text }, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-zk-sm bg-zk-accent-tint text-zk-accent flex items-center justify-center shrink-0">
                            <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-zk-caption text-zk-secondary leading-snug">{text}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

/** Groups that need attention rank above healthy ones (§10.2). */
function needsAttention(g: GroupSummary): boolean {
    const h = g.onboardingStatus ?? "pending";
    return g.active && (h === "warning" || h === "blocked");
}

function GroupsPage() {
    const { t } = useTranslation();
    const { impact } = useHaptics();
    const [size, setSize] = useState(PAGE_SIZE);
    // Single growing page — "load more" raises the page size (same endpoint, no
    // numbered pagination on a mobile list, §Groups problem 1).
    const { data, isLoading, isFetching, isError, refetch } = useGroups({ page: 0, size });
    const enterClass = useTabTransition(1);

    const groups = data?.content ?? [];
    const totalElements = data?.totalElements ?? 0;
    const hasMore = groups.length < totalElements;
    const loadingMore = isFetching && !isLoading;

    const sorted = [...groups].sort(
        (a, b) => Number(needsAttention(b)) - Number(needsAttention(a)),
    );

    return (
        <PullToRefresh onRefresh={() => refetch()}>
        <div className={enterClass}>
            <div className="mb-5">
                <h1 className="text-zk-title text-zk font-display">{t("groups.title")}</h1>
                <p className="text-zk-body-md text-zk-secondary mt-1">
                    {totalElements > 1
                        ? t("groups.description_plural", { count: totalElements })
                        : totalElements === 1
                            ? t("groups.description_single")
                            : t("groups.description_empty")}
                </p>
            </div>

            {isLoading && (
                <div className="space-y-3">
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                </div>
            )}

            {!isLoading && isError && groups.length === 0 && (
                <ErrorState onRetry={() => refetch()} retrying={isFetching} />
            )}

            {!isLoading && !isError && groups.length === 0 && <GroupsEmptyState />}

            {!isLoading && groups.length > 0 && (
                <div className="space-y-3">
                    {sorted.map((group) => (
                        <GroupCard key={group.groupId} group={group} />
                    ))}
                </div>
            )}

            {!isLoading && hasMore && (
                <div className="flex justify-center mt-5">
                    <Button
                        variant="ghost"
                        size="md"
                        loading={loadingMore}
                        onClick={() => { impact("light"); setSize((s) => s + PAGE_SIZE); }}
                    >
                        {t("groups.loadMore")}
                    </Button>
                </div>
            )}
        </div>
        </PullToRefresh>
    );
}
