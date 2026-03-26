import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Users2, MessageSquare, Zap, BotIcon } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { GroupCard } from "@/components/groups";
import { useGroups, type GroupListParams } from "@/hooks";
import { ListControls } from "@/components/ui/list-controls.tsx";

export const Route = createFileRoute("/_authenticated/groups/")({
    component: GroupsPage,
});

function GroupsEmptyState() {
    return (
        <div className="flex flex-col items-center text-center px-4 py-10">
            {/* Icon cluster */}
            <div className="relative mb-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-500/20 dark:to-primary-500/10 flex items-center justify-center">
                    <Users2 className="w-9 h-9 text-primary-400" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center shadow-md">
                    <BotIcon className="w-3.5 h-3.5 text-white" />
                </div>
            </div>

            <h2 className="text-lg font-bold text-text-primary font-display mb-1">
                No groups yet
            </h2>
            <p className="text-sm text-text-secondary max-w-xs mb-6">
                Groups appear here automatically once your bot is added to a Telegram group as an admin.
            </p>

            {/* How it works */}
            <div className="w-full max-w-sm rounded-3xl bg-black/[0.025] dark:bg-white/[0.04] border border-border-subtle p-5 text-left space-y-3">
                <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest">How it works</p>
                {[
                    { icon: BotIcon,        text: "Register a bot in the Bots tab" },
                    { icon: Users2,         text: "Add the bot to your Telegram group as an admin" },
                    { icon: MessageSquare,  text: "The group appears here automatically" },
                    { icon: Zap,            text: "Configure mood, directives and response rate" },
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
    const [params, setParams] = useState<GroupListParams>({ page: 0, size: 10 });
    const { data, isLoading } = useGroups(params);

    const groups = data?.content ?? [];
    const totalPages = data?.totalPages ?? 0;
    const totalElements = data?.totalElements ?? 0;

    return (
        <div className="animate-in">
            <PageHeader
                title="Groups"
                description={
                    totalElements > 0
                        ? `${totalElements} group${totalElements !== 1 ? "s" : ""} total`
                        : "Manage your Telegram groups"
                }
                action={
                    <ListControls
                        page={params.page ?? 0}
                        size={params.size ?? 10}
                        totalPages={totalPages}
                        onPageChange={(page) => setParams((p) => ({ ...p, page }))}
                        onSizeChange={(size) => setParams((p) => ({ ...p, size, page: 0 }))}
                    />
                }
            />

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
                    {groups.map((group, i) => (
                        <div key={group.groupId} className={`animate-in stagger-${Math.min(i + 1, 6)}`}>
                            <GroupCard group={group} />
                        </div>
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