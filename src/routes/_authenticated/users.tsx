import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { UserPlus, Shield, Search, Send, X, RotateCcw, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageSizeSelect } from "@/components/ui/page-size-select";
import { cn } from "@/lib/utils";
import {
    CreateUserDialog,
    EditUserDialog,
    ChangePasswordDialog,
    DeleteUserDialog,
    ManageSubscriptionDialog,
} from "@/components/users";
import {
    useAdminUsers,
    useCreateAdminUser,
    useUpdateAdminUser,
    useChangePassword,
    useDeleteAdminUser,
    useReactivateUser,
    usePermanentDeleteUser,
    useCancelUserDeletion,
    type UserListParams,
} from "@/hooks";
import type { AdminUser, CreateAdminUser, UpdateAdminUser } from "@/lib/types";
import { useTranslation } from "react-i18next";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/_authenticated/users")({
    beforeLoad: ({ context }) => {
        if (context.auth.user?.role !== "SUPER_ADMIN") {
            throw redirect({ to: "/" });
        }
    },
    component: UsersPage,
});

type DialogState =
    | { type: "none" }
    | { type: "create" }
    | { type: "edit"; user: AdminUser }
    | { type: "password"; user: AdminUser }
    | { type: "delete"; user: AdminUser }
    | { type: "subscription"; user: AdminUser };

function UserRowCard({ user, onEdit, onChangePassword, onDelete, onManageSubscription, onReactivate, onCancelDeletion, onPermanentDelete }: {
    user: AdminUser;
    onEdit: (u: AdminUser) => void;
    onChangePassword: (u: AdminUser) => void;
    onDelete: (u: AdminUser) => void;
    onManageSubscription: (u: AdminUser) => void;
    onReactivate: (u: AdminUser) => void;
    onCancelDeletion: (u: AdminUser) => void;
    onPermanentDelete: (u: AdminUser) => void;
}) {
    const { t } = useTranslation();
    const isTelegram = !!user.telegramId;
    const isPendingDelete = !!user.scheduledDeleteAt;
    const displayName = user.displayName || user.username;

    return (
        <div className={cn(
            "rounded-2xl border p-4 space-y-3 transition-colors",
            isPendingDelete
                ? "border-red-200 dark:border-red-500/30 bg-red-50/50 dark:bg-red-500/5"
                : user.active
                    ? "border-black/[0.06] dark:border-white/[0.08] bg-white dark:bg-white/[0.03]"
                    : "border-black/[0.04] dark:border-white/[0.05] bg-black/[0.02] dark:bg-white/[0.02] opacity-70",
        )}>
            {/* Header row */}
            <div className="flex items-start gap-3">
                <div className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-sm font-bold",
                    isTelegram ? "bg-[#2AABEE]/15 text-[#1D8DC0]" : "bg-primary-100 dark:bg-primary-500/20 text-primary-600",
                )}>
                    {isTelegram ? <Send className="w-4 h-4" /> : (displayName.slice(0, 1).toUpperCase())}
                </div>
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-semibold text-text-primary">{displayName}</span>
                        {isTelegram && (
                            <Badge variant="default" className="text-[10px] px-1.5 py-0 bg-[#2AABEE]/15 text-[#1D8DC0] border-0">
                                Telegram
                            </Badge>
                        )}
                        {!user.active && !isPendingDelete && (
                            <Badge variant="neutral" dot>{t("users_page.inactive")}</Badge>
                        )}
                        {isPendingDelete && (
                            <Badge variant="warning" dot>{t("users_page.pendingDelete")}</Badge>
                        )}
                    </div>
                    <div className="flex items-center gap-2 flex-wrap mt-0.5">
                        <span className="text-[11px] text-text-tertiary">@{user.username}</span>
                        <span className="text-[11px] text-text-tertiary">·</span>
                        <span className="text-[11px] text-text-tertiary">{user.role === "SUPER_ADMIN" ? "Super Admin" : "Owner"}</span>
                        {user.scheduledDeleteAt && (
                            <>
                                <span className="text-[11px] text-text-tertiary">·</span>
                                <span className="text-[11px] text-danger">
                                    {t("users_page.deleteIn", {
                                        time: formatDistanceToNow(new Date(user.scheduledDeleteAt), { addSuffix: true }),
                                    })}
                                </span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 flex-wrap">
                {user.active && !isPendingDelete && (
                    <>
                        <button
                            onClick={() => onEdit(user)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:bg-black/[0.07] transition-colors"
                        >
                            {t("common.edit")}
                        </button>
                        <button
                            onClick={() => onChangePassword(user)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:bg-black/[0.07] transition-colors"
                        >
                            {t("users_page.password")}
                        </button>
                        <button
                            onClick={() => onManageSubscription(user)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:bg-black/[0.07] transition-colors"
                        >
                            {t("users_page.subscription")}
                        </button>
                        <button
                            onClick={() => onDelete(user)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg text-danger hover:bg-danger-light transition-colors"
                        >
                            {t("users_page.deactivate")}
                        </button>
                    </>
                )}
                {isPendingDelete && (
                    <button
                        onClick={() => onCancelDeletion(user)}
                        className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400 hover:bg-amber-100 transition-colors flex items-center gap-1"
                    >
                        <RotateCcw className="w-3 h-3" />
                        {t("users_page.cancelDeletion")}
                    </button>
                )}
                {!user.active && !isPendingDelete && (
                    <>
                        <button
                            onClick={() => onReactivate(user)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 transition-colors flex items-center gap-1"
                        >
                            <RotateCcw className="w-3 h-3" />
                            {t("users_page.reactivate")}
                        </button>
                        <button
                            onClick={() => onPermanentDelete(user)}
                            className="text-[11px] font-semibold px-2.5 py-1 rounded-lg text-danger hover:bg-danger-light transition-colors flex items-center gap-1"
                        >
                            <Trash2 className="w-3 h-3" />
                            {t("users_page.permanentDelete")}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}

function UsersPage() {
    const { t } = useTranslation();
    const [params, setParams] = useState<UserListParams>({ page: 0, size: 10 });
    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<boolean | undefined>(true);

    const queryParams: UserListParams = {
        ...params,
        q: search || undefined,
        active: activeFilter,
    };

    const { data, isLoading } = useAdminUsers(queryParams);
    const createUser = useCreateAdminUser();
    const deleteUser = useDeleteAdminUser();
    const reactivateUser = useReactivateUser();
    const permanentDelete = usePermanentDeleteUser();
    const cancelDeletion = useCancelUserDeletion();

    const [dialog, setDialog] = useState<DialogState>({ type: "none" });

    const activeUser =
        dialog.type === "edit" || dialog.type === "password" || dialog.type === "delete"
            ? dialog.user : null;

    const updateUser = useUpdateAdminUser(activeUser?.id ?? 0);
    const changePassword = useChangePassword(activeUser?.id ?? 0);
    const closeDialog = () => setDialog({ type: "none" });

    const handleCreate = (data: CreateAdminUser) => createUser.mutate(data, { onSuccess: closeDialog });
    const handleEdit = (data: UpdateAdminUser) => { if (!activeUser) return; updateUser.mutate(data, { onSuccess: closeDialog }); };
    const handleChangePassword = (password: string) => { if (!activeUser) return; changePassword.mutate({ password }, { onSuccess: closeDialog }); };
    const handleDelete = () => { if (!activeUser) return; deleteUser.mutate(activeUser.id, { onSuccess: closeDialog }); };

    const users = data?.content ?? [];
    const totalPages = data?.totalPages ?? 0;
    const totalElements = data?.totalElements ?? 0;

    return (
        <div className="animate-in">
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
                        <Button size="sm" onClick={() => setDialog({ type: "create" })}>
                            <UserPlus className="w-4 h-4" />
                            {t("users.addUser")}
                        </Button>
                    </div>
                }
            />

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
                <div className="space-y-3">
                    <SkeletonCard /><SkeletonCard /><SkeletonCard />
                </div>
            )}

            {!isLoading && users.length === 0 && (
                <EmptyState
                    icon={<Shield className="w-6 h-6" />}
                    title={search ? t("users_page.noResults") : t("users.empty")}
                    description={search ? t("users_page.noResultsDesc") : t("users.emptyDesc")}
                    action={!search ? { label: t("users.addUser"), onClick: () => setDialog({ type: "create" }) } : undefined}
                />
            )}

            {!isLoading && users.length > 0 && (
                <>
                    <div className="space-y-3">
                        {users.map((user, i) => (
                            <div key={user.id} className={`animate-in stagger-${Math.min(i + 1, 6)}`}>
                                <UserRowCard
                                    user={user}
                                    onEdit={(u) => setDialog({ type: "edit", user: u })}
                                    onChangePassword={(u) => setDialog({ type: "password", user: u })}
                                    onDelete={(u) => setDialog({ type: "delete", user: u })}
                                    onManageSubscription={(u) => setDialog({ type: "subscription", user: u })}
                                    onReactivate={(u) => reactivateUser.mutate(u.id)}
                                    onCancelDeletion={(u) => cancelDeletion.mutate(u.id)}
                                    onPermanentDelete={(u) => permanentDelete.mutate(u.id)}
                                />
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

            <CreateUserDialog open={dialog.type === "create"} onClose={closeDialog} onSubmit={handleCreate} loading={createUser.isPending} />
            <EditUserDialog open={dialog.type === "edit"} onClose={closeDialog} user={activeUser} onSubmit={handleEdit} loading={updateUser.isPending} />
            <ChangePasswordDialog open={dialog.type === "password"} onClose={closeDialog} user={activeUser} onSubmit={handleChangePassword} loading={changePassword.isPending} />
            <DeleteUserDialog open={dialog.type === "delete"} onClose={closeDialog} user={activeUser} onConfirm={handleDelete} loading={deleteUser.isPending} />
            {dialog.type === "subscription" && (
                <ManageSubscriptionDialog open onClose={closeDialog} user={dialog.user} />
            )}
        </div>
    );
}