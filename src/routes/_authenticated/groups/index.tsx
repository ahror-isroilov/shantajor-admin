import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Users2, MessageSquare, Zap, BotIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { GroupCard } from "@/components/groups";
import { useGroups, useTabTransition, type GroupListParams } from "@/hooks";
import { ListControls } from "@/components/ui/list-controls.tsx";

export const Route = createFileRoute("/_authenticated/groups/")({
    component: GroupsPage,
});

function GroupsEmptyState() {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col items-center text-center px-4 py-10">
            <div className="relative mb-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-500/20 dark:to-primary-500/10 flex items-center justify-center">
                    <Users2 className="w-9 h-9 text-primary-400" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center shadow-md">
                    <BotIcon className="w-3.5 h-3.5 text-white" />
                </div>
            </div>

            <h2 className="text-lg font-bold text-text-primary font-display mb-1">
                {t("groups.empty.title")}
            </h2>
            <p className="text-sm text-text-secondary max-w-xs mb-6">
                {t("groups.empty.desc")}
            </p>

            <div className="w-full max-w-sm rounded-3xl bg-black/[0.025] dark:bg-white/[0.04] border border-border-subtle p-5 text-left space-y-3">
                <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest">{t("groups.empty.howItWorks")}</p>
                {[
                    { icon: MessageSquare,  text: t("groups.empty.step1") },
                    { icon: Users2,         text: t("groups.empty.step2") },
                    { icon: Zap,            text: t("groups.empty.step3") },
                ].map(({ icon: Icon, text }, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-xl bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
                            <Icon className="w-3.5 h-3.5 text-primary-500" />
                        </div>
                        <span className="text-xs text-text-secondary leading-snug">{text}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function GroupsPage() {
    const { t } = useTranslation();
    const [params, setParams] = useState<GroupListParams>({ page: 0, size: 10 });
    const { data, isLoading } = useGroups(params);
    const enterClass = useTabTransition(1);

    const groups = data?.content ?? [];
    const totalPages = data?.totalPages ?? 0;
    const totalElements = data?.totalElements ?? 0;

    return (
        <div className={enterClass}>
            <div className="mb-5">
                <div className="flex items-center justify-between gap-3">
                    <h1 className="text-xl font-bold text-text-primary font-display">{t("groups.title")}</h1>
                    <ListControls
                        page={params.page ?? 0}
                        size={params.size ?? 10}
                        totalPages={totalPages}
                        onPageChange={(page) => setParams((p) => ({ ...p, page }))}
                        onSizeChange={(size) => setParams((p) => ({ ...p, size, page: 0 }))}
                    />
                </div>
                <p className="text-sm text-text-secondary mt-0.5">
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

            {!isLoading && groups.length === 0 && <GroupsEmptyState />}

            {!isLoading && groups.length > 0 && (
                <div className="space-y-3">
                    {groups.map((group) => (
                        <GroupCard key={group.groupId} group={group} />
                    ))}
                </div>
            )}

            {totalPages > 1 && (
                <Pagination
                    page={params.page ?? 0}
                    totalPages={totalPages}
                    onPageChange={(page) => setParams((p) => ({ ...p, page }))}
                />
            )}
        </div>
    );
}