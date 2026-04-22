import { useState } from "react";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { UserPlus, Shield, Search, Send, X, ChevronRight, ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageSizeSelect } from "@/components/ui/page-size-select";
import { cn } from "@/lib/utils";
import { CreateUserDialog } from "@/components/users";
import {
    useAdminUsers,
    useCreateAdminUser,
    type UserListParams,
} from "@/hooks";
import type { AdminUser, CreateAdminUser } from "@/lib/types";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/_authenticated/users/")({
    beforeLoad: ({ context }) => {
        if (context.auth.user?.role !== "SUPER_ADMIN") {
            throw redirect({ to: "/" });
        }
    },
    component: UsersPage,
});

function UserRowCard({ user, onClick }: { user: AdminUser; onClick: () => void }) {
    const { t } = useTranslation();
    const isTelegram = !!user.telegramId;
    const isPendingDelete = !!user.scheduledDeleteAt;
    const displayName = user.displayName || user.username;

    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-3xl border text-left transition-colors active:scale-[0.99]",
                isPendingDelete
                    ? "border-red-400/40 dark:border-red-400/25 bg-red-50/30 dark:bg-red-500/[0.06]"
                    : user.active
                        ? "border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-white/[0.03] hover:bg-black/[0.02] dark:hover:bg-white/[0.05]"
                        : "border-black/[0.06] dark:border-white/[0.08] bg-black/[0.02] dark:bg-white/[0.02] opacity-50",
            )}
        >
            {/* Avatar */}
            <div className={cn(
                "w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-sm font-bold",
                isTelegram ? "bg-[#2AABEE]/15 text-[#1D8DC0]" : "bg-primary-100 dark:bg-primary-500/20 text-primary-600",
            )}>
                {isTelegram ? <Send className="w-4 h-4" /> : displayName.slice(0, 1).toUpperCase()}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-semibold text-text-primary truncate">{displayName}</span>
                    {isTelegram && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-[#2AABEE]/15 text-[#1D8DC0] shrink-0">
                            Telegram
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                    <span className="text-[11px] text-text-tertiary">@{user.username}</span>
                    <span className="text-[11px] text-text-tertiary">·</span>
                    <span className="text-[11px] text-text-tertiary">{user.role === "SUPER_ADMIN" ? "Super Admin" : "Owner"}</span>
                    {!user.active && !isPendingDelete && (
                        <Badge variant="neutral" dot>{t("users_page.inactive")}</Badge>
                    )}
                    {isPendingDelete && (
                        <Badge variant="warning" dot>{t("users_page.pendingDelete")}</Badge>
                    )}
                </div>
            </div>

            <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />
        </button>
    );
}

function UsersPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [params, setParams] = useState<UserListParams>({ page: 0, size: 10 });
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<boolean | undefined>(true);
    const [createOpen, setCreateOpen] = useState(false);

    const queryParams: UserListParams = {
        ...params,
        q: search || undefined,
        active: activeFilter,
    };

    const { data, isLoading } = useAdminUsers(queryParams);
    const createUser = useCreateAdminUser();

    const handleCreate = (data: CreateAdminUser) =>
        createUser.mutate(data, { onSuccess: () => setCreateOpen(false) });

    const openUser = (user: AdminUser) =>
        navigate({ to: "/users/$userId" as any, params: { userId: String(user.id) } as any });

    const users = data?.content ?? [];
    const totalPages = data?.totalPages ?? 0;
    const totalElements = data?.totalElements ?? 0;

    return (
        <div className="animate-in">
            {/* Mobile back button */}
            <div className="flex items-center gap-3 mb-4 lg:hidden">
                <button
                    onClick={() => navigate({ to: "/" })}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <h1 className="text-lg font-bold text-text-primary flex-1">{t("users.title")}</h1>
                <Button size="sm" onClick={() => setCreateOpen(true)}>
                    <UserPlus className="w-4 h-4" />
                    {t("users.addUser")}
                </Button>
            </div>
            <div className="hidden lg:block">
                <PageHeader
                    title={t("users.title")}
                    description={totalElements > 0
                        ? t("users_page.accounts", { count: totalElements })
                        : t("users.description")}
                    action={
                        <div className="flex items-center gap-2">
                            <PageSizeSelect
                                value={params.size ?? 10}
                                onChange={(size) => setParams((p) => ({ ...p, size, page: 0 }))}
                            />
                            <Button size="sm" onClick={() => setCreateOpen(true)}>
                                <UserPlus className="w-4 h-4" />
                                {t("users.addUser")}
                            </Button>
                        </div>
                    }
                />
            </div>

            {/* Search + filter */}
            <div className="flex gap-2 mb-5">
                <div className="relative flex-1 min-w-0">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
                    <input
                        value={search}
                        onChange={(e) => { setSearch(e.target.value); setParams((p) => ({ ...p, page: 0 })); }}
                        placeholder={t("users_page.searchPlaceholder")}
                        className="w-full pl-9 pr-8 py-2.5 rounded-2xl border border-border-subtle bg-white/50 dark:bg-white/[0.05] text-sm placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300"
                    />
                    {search && (
                        <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary">
                            <X className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
                <select
                    value={activeFilter === undefined ? "all" : String(activeFilter)}
                    onChange={(e) => {
                        const v = e.target.value;
                        setActiveFilter(v === "all" ? undefined : v === "true");
                        setParams((p) => ({ ...p, page: 0 }));
                    }}
                    className="shrink-0 px-3 py-2.5 rounded-2xl border border-border-subtle bg-white/50 dark:bg-white/[0.05] text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 cursor-pointer"
                >
                    <option value="true">{t("users_page.filterActive")}</option>
                    <option value="false">{t("users_page.filterInactive")}</option>
                    <option value="all">{t("users_page.filterAll")}</option>
                </select>
            </div>

            {isLoading && (
                <div className="space-y-2">
                    <SkeletonCard /><SkeletonCard /><SkeletonCard />
                </div>
            )}

            {!isLoading && users.length === 0 && (
                <EmptyState
                    icon={<Shield className="w-6 h-6" />}
                    title={search ? t("users_page.noResults") : t("users.empty")}
                    description={search ? t("users_page.noResultsDesc") : t("users.emptyDesc")}
                    action={!search ? { label: t("users.addUser"), onClick: () => setCreateOpen(true) } : undefined}
                />
            )}

            {!isLoading && users.length > 0 && (
                <>
                    <div className="space-y-2">
                        {users.map((user, i) => (
                            <div key={user.id} className={`animate-in stagger-${Math.min(i + 1, 6)}`}>
                                <UserRowCard user={user} onClick={() => openUser(user)} />
                            </div>
                        ))}
                    </div>
                    <Pagination
                        page={params.page ?? 0}
                        totalPages={totalPages}
                        onPageChange={(page) => setParams((p) => ({ ...p, page }))}
                    />
                </>
            )}

            <CreateUserDialog
                open={createOpen}
                onClose={() => setCreateOpen(false)}
                onSubmit={handleCreate}
                loading={createUser.isPending}
            />
        </div>
    );
}