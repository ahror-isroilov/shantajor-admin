import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Users2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { GroupCard } from "@/components/groups";
import { useGroups, type GroupListParams } from "@/hooks";
import {ListControls} from "@/components/ui/list-controls.tsx";

export const Route = createFileRoute("/_authenticated/groups/")({
    component: GroupsPage,
});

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

            {!isLoading && groups.length === 0 && (
                <EmptyState
                    icon={<Users2 className="w-6 h-6" />}
                    title="No groups yet"
                    description="Groups appear here automatically when the bot is added to a Telegram group"
                />
            )}

            {!isLoading && groups.length > 0 && (
                <div className="space-y-3">
                    {groups.map((group, i) => (
                        <div
                            key={group.groupId}
                            className={`animate-in stagger-${Math.min(i + 1, 6)}`}
                        >
                            <GroupCard group={group} />
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination moved here to be in the same horizontal line as the header */}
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