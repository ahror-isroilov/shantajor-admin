import { useRef, useEffect, useCallback } from "react";
import { User, MessageSquare, Sparkles, Loader2 } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { MemberProfile } from "@/lib/types";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import type { PageDto } from "@/lib/types";
import { useTranslation } from "react-i18next";

interface MemberListProps {
    query: UseInfiniteQueryResult<
        InfiniteData<PageDto<MemberProfile>>,
        Error
    >;
}

export function MemberList({ query }: MemberListProps) {
    const { t } = useTranslation();
    const {
        data,
        isLoading,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
    } = query;

    const scrollRef = useRef<HTMLDivElement>(null);

    const handleScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
        if (nearBottom && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    if (isLoading) {
        return (
            <Card>
                <Skeleton className="h-5 w-32 mb-4" />
                <div className="space-y-3">
                    <Skeleton className="h-20 w-full rounded-xl" />
                    <Skeleton className="h-20 w-full rounded-xl" />
                    <Skeleton className="h-20 w-full rounded-xl" />
                </div>
            </Card>
        );
    }

    const members = data?.pages.flatMap((p) => p.content) ?? [];
    const totalElements = data?.pages[0]?.totalElements ?? 0;

    return (
        <Card>
            <div className="flex items-center justify-between mb-4">
                <CardTitle>{t("groups_members.title")}</CardTitle>
                {totalElements > 0 && (
                    <span className="text-xs text-text-tertiary">
            {t("groupDetail.ofProfiles", { shown: members.length, total: totalElements })}
          </span>
                )}
            </div>

            {members.length === 0 ? (
                <EmptyState
                    icon={<User className="w-6 h-6" />}
                    title={t("groups_members.noMembers")}
                    description={t("groups_members.noMembersDesc")}
                    className="py-8"
                />
            ) : (
                <div
                    ref={scrollRef}
                    className="max-h-[480px] overflow-y-auto space-y-3 pr-1 -mr-1"
                >
                    {members.map((m) => (
                        <MemberCard key={`${m.groupId}-${m.userId}`} member={m} />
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
            )}
        </Card>
    );
}

function MemberCard({ member }: { member: MemberProfile }) {
    const { t } = useTranslation();
    const hasDetails =
        member.traits ||
        member.speechStyle ||
        member.catchphrases ||
        member.jokePatterns ||
        member.botAttitude;

    return (
        <div className="rounded-xl border border-border-subtle p-3.5">
            <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-primary-50 flex items-center justify-center text-primary-500 text-xs font-semibold uppercase shrink-0">
                    {member.name?.charAt(0) ?? "?"}
                </div>
                <div className="min-w-0">
                    <div className="text-sm font-medium text-text-primary truncate">
                        {member.name ?? t("groups_members.unknown")}
                    </div>
                    {member.username && (
                        <div className="text-[11px] text-text-tertiary">
                            @{member.username}
                        </div>
                    )}
                </div>
            </div>

            {hasDetails && (
                <div className="mt-2.5 space-y-1.5">
                    {member.traits && (
                        <DetailRow
                            icon={<Sparkles className="w-3 h-3" />}
                            label={t("groups_members.traits")}
                            value={member.traits}
                        />
                    )}
                    {member.speechStyle && (
                        <DetailRow
                            icon={<MessageSquare className="w-3 h-3" />}
                            label={t("groups_members.speech")}
                            value={member.speechStyle}
                        />
                    )}
                    {member.catchphrases && (
                        <DetailRow label={t("groups_members.catchphrases")} value={member.catchphrases} />
                    )}
                    {member.jokePatterns && (
                        <DetailRow label={t("groups_members.humor")} value={member.jokePatterns} />
                    )}
                    {member.botAttitude && (
                        <DetailRow label={t("groups_members.botTreatsAs")} value={member.botAttitude} />
                    )}
                </div>
            )}
        </div>
    );
}

function DetailRow({
                       icon,
                       label,
                       value,
                   }: {
    icon?: React.ReactNode;
    label: string;
    value: string;
}) {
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