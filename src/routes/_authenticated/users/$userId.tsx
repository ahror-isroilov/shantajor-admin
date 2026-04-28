import { useState } from "react";
import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import {
    ArrowLeft, Send, RotateCcw, Trash2, AlertTriangle,
    CreditCard, KeyRound, ShieldOff, ShieldCheck,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { ManageSubscriptionDialog } from "@/components/users";
import { UpdateAdminUserSchema } from "@/lib/schemas";
import {
    useAdminUser, useUpdateAdminUser, useChangePassword,
    useReactivateUser, usePermanentDeleteUser, useCancelUserDeletion,
} from "@/hooks";
import { cn } from "@/lib/utils";
import type { UpdateAdminUser } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/users/$userId")({
    beforeLoad: ({ context }) => {
        if (context.auth.user?.role !== "SUPER_ADMIN") throw redirect({ to: "/" });
    },
    component: UserDetailPage,
});

function SectionLabel({ label }: { label: string }) {
    return <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-1.5">{label}</p>;
}

function GroupCard({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={cn("rounded-3xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden", className)}>
            {children}
        </div>
    );
}

function Divider() {
    return <div className="h-px bg-black/[0.05] dark:bg-white/[0.07] mx-4" />;
}

function UserDetailPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { userId } = Route.useParams();
    const id = Number(userId);

    const { data: user, isLoading } = useAdminUser(id);
    const updateUser = useUpdateAdminUser(id);
    const changePassword = useChangePassword(id);
    const reactivate = useReactivateUser();
    const permanentDelete = usePermanentDeleteUser();
    const cancelDeletion = useCancelUserDeletion();

    const [subOpen, setSubOpen] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [newPassword, setNewPassword] = useState("");
    const [exiting, setExiting] = useState(false);

    const form = useForm<UpdateAdminUser>({
        resolver: zodResolver(UpdateAdminUserSchema),
        values: user ? {
            displayName: user.displayName ?? "",
            username: user.username ?? "",
            role: user.role,
            active: user.active,
        } : undefined,
    });

    const handleBack = () => {
        setExiting(true);
        setTimeout(() => navigate({ to: "/users" as any }), 200);
    };

    const onSave = form.handleSubmit((data) => {
        updateUser.mutate(data);
    });

    const onSetPassword = () => {
        if (!newPassword || newPassword.length < 6) return;
        changePassword.mutate({ password: newPassword }, { onSuccess: () => setNewPassword("") });
    };

    const isTelegram = !!user?.telegramId;
    const isPendingDelete = !!user?.scheduledDeleteAt;
    const displayName = user?.displayName || user?.username || "";
    // Super admins cannot be deactivated or deleted
    const canDelete = user?.role !== "SUPER_ADMIN";

    if (isLoading) return (
        <div className="max-w-md space-y-4 animate-in">
            <Skeleton className="h-10 w-48 rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-3xl" />
            <Skeleton className="h-48 w-full rounded-3xl" />
        </div>
    );

    if (!user) return null;

    return (
        <div className={cn("max-w-md pb-16 space-y-6", exiting ? "animate-slide-out-right" : "animate-slide-in-right")}>

            {/* Back + name header */}
            <div className="flex items-center gap-3">
                <button onClick={handleBack}
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <h1 className="text-lg font-bold text-text-primary leading-tight truncate">{displayName}</h1>
            </div>

            {/* Identity card */}
            <GroupCard>
                <div className="flex items-center gap-4 px-4 py-4">
                    <div className={cn(
                        "w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold shrink-0",
                        isTelegram ? "bg-[#2AABEE]/15 text-[#1D8DC0]" : "bg-primary-100 dark:bg-primary-500/20 text-primary-600",
                    )}>
                        {isTelegram ? <Send className="w-6 h-6" /> : displayName.slice(0, 1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-bold text-text-primary truncate">{displayName}</p>
                        <p className="text-xs text-text-tertiary mb-1.5">@{user.username}</p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                            {isTelegram && user.username && (
                                <a
                                    href={`https://t.me/${user.username}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2AABEE]/15 text-[#1D8DC0] active:opacity-70 transition-opacity"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Send className="w-2.5 h-2.5" />
                                    Telegram
                                </a>
                            )}
                            {!user.active && !isPendingDelete && <Badge variant="neutral" dot>{t("users_page.inactive")}</Badge>}
                            {isPendingDelete && <Badge variant="warning" dot>{t("users_page.pendingDelete")}</Badge>}
                            <Badge variant="neutral">{user.role === "SUPER_ADMIN" ? "Super Admin" : "Owner"}</Badge>
                        </div>
                    </div>
                </div>
            </GroupCard>

            {/* Edit form */}
            <div>
                <SectionLabel label={t("account.profileSection")} />
                <GroupCard>
                    <form onSubmit={onSave}>
                        <div className="px-4 pt-4 pb-3 space-y-3">
                            <Input
                                label={t("account.displayName")}
                                placeholder={displayName}
                                {...form.register("displayName")}
                            />
                            <div className={cn(isTelegram && "opacity-50 pointer-events-none")}>
                                <Input
                                    label={t("account.username")}
                                    placeholder={user.username}
                                    hint={isTelegram ? t("account.usernameReadOnly") : undefined}
                                    {...form.register("username")}
                                />
                            </div>

                            {/* Role */}
                            <div className="space-y-1.5">
                                <label className="block text-sm font-medium text-text-primary">{t("users_page.role")}</label>
                                <select
                                    {...form.register("role")}
                                    className="w-full px-4 py-2.5 rounded-2xl border border-border-subtle bg-white/50 dark:bg-white/[0.05] text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-primary-300 cursor-pointer"
                                >
                                    <option value="OWNER">Owner</option>
                                    <option value="SUPER_ADMIN">Super Admin</option>
                                </select>
                            </div>
                        </div>
                        <Divider />
                        <div className="px-4 py-3">
                            <Button
                                type="submit"
                                className="w-full"
                                loading={updateUser.isPending}
                                disabled={!form.formState.isDirty}
                            >
                                {t("common.save")}
                            </Button>
                        </div>
                    </form>
                </GroupCard>
            </div>

            {/* Password */}
            <div>
                <SectionLabel label={t("account.changePassword")} />
                <GroupCard>
                    <div className="px-4 pt-4 pb-3 space-y-3">
                        <Input
                            placeholder="••••••••"
                            type="password"
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                        />
                        {newPassword.length > 0 && newPassword.length < 6 && (
                            <p className="text-xs text-text-tertiary px-1">{t("users_page.passwordMinLength")}</p>
                        )}
                        <Button
                            type="button"
                            className="w-full"
                            onClick={onSetPassword}
                            loading={changePassword.isPending}
                            disabled={newPassword.length < 6}
                        >
                            <KeyRound className="w-4 h-4" />
                            {t("account.updatePassword")}
                        </Button>
                    </div>
                </GroupCard>
            </div>

            {/* Actions */}
            <div>
                <SectionLabel label={t("users_page.actions")} />
                <GroupCard>
                    {/* Subscription */}
                    <button
                        onClick={() => setSubOpen(true)}
                        className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.04] active:bg-black/[0.04] transition-colors text-left"
                    >
                        <div className="w-8 h-8 rounded-xl bg-black/[0.05] dark:bg-white/[0.08] flex items-center justify-center shrink-0">
                            <CreditCard className="w-4 h-4 text-text-secondary" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-primary">{t("users_page.subscription")}</p>
                            <p className="text-[11px] text-text-tertiary">{t("users_page.manageSubDesc")}</p>
                        </div>
                    </button>

                    {/* State-based action */}
                    {(isPendingDelete || !user.active) && <Divider />}

                    {isPendingDelete && (
                        <button
                            onClick={() => cancelDeletion.mutate(id)}
                            className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.04] active:bg-black/[0.04] transition-colors text-left"
                        >
                            <div className="w-8 h-8 rounded-xl bg-amber-100 dark:bg-amber-500/15 flex items-center justify-center shrink-0">
                                <RotateCcw className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                            </div>
                            <p className="text-sm font-medium text-amber-700 dark:text-amber-400">{t("users_page.cancelDeletion")}</p>
                        </button>
                    )}

                    {!user.active && !isPendingDelete && (
                        <button
                            onClick={() => reactivate.mutate(id)}
                            className="w-full flex items-center gap-3 px-4 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.04] active:bg-black/[0.04] transition-colors text-left"
                        >
                            <div className="w-8 h-8 rounded-xl bg-emerald-100 dark:bg-emerald-500/15 flex items-center justify-center shrink-0">
                                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{t("users_page.reactivate")}</p>
                        </button>
                    )}
                </GroupCard>
            </div>

            {/* Danger actions — hidden for SUPER_ADMIN targets */}
            {canDelete && (
                user.active && !isPendingDelete ? (
                    <div className="grid grid-cols-2 gap-3">
                        <button
                            onClick={() => updateUser.mutate({ active: false })}
                            disabled={updateUser.isPending}
                            className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-3xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/60 dark:border-amber-500/20 hover:bg-amber-100/60 active:scale-[0.97] transition-all disabled:opacity-60"
                        >
                            <ShieldOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                            <span className="text-sm font-semibold text-amber-700 dark:text-amber-400 truncate">{t("users_page.deactivate")}</span>
                        </button>
                        <button
                            onClick={() => setConfirmDelete(true)}
                            className="flex items-center justify-center gap-2 px-4 py-3.5 rounded-3xl bg-red-50 dark:bg-red-500/10 border border-red-200/60 dark:border-red-500/20 hover:bg-red-100/60 active:scale-[0.97] transition-all"
                        >
                            <Trash2 className="w-4 h-4 text-danger shrink-0" />
                            <span className="text-sm font-semibold text-danger truncate">{t("users_page.permanentDelete")}</span>
                        </button>
                    </div>
                ) : (
                    <button
                        onClick={() => setConfirmDelete(true)}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3.5 rounded-3xl bg-red-50 dark:bg-red-500/10 border border-red-200/60 dark:border-red-500/20 hover:bg-red-100/60 active:scale-[0.97] transition-all"
                    >
                        <Trash2 className="w-4 h-4 text-danger shrink-0" />
                        <span className="text-sm font-semibold text-danger">{t("users_page.permanentDelete")}</span>
                    </button>
                )
            )}

            {subOpen && <ManageSubscriptionDialog open onClose={() => setSubOpen(false)} user={user} />}

            <Dialog open={confirmDelete} onClose={() => setConfirmDelete(false)}>
                <DialogHeader onClose={() => setConfirmDelete(false)}>
                    <DialogTitle>{t("users_page.permanentDelete")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20">
                        <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                        <p className="text-xs text-danger leading-relaxed">
                            {t("users_page.permanentDeleteWarning")}
                        </p>
                    </div>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setConfirmDelete(false)}>{t("common.cancel")}</Button>
                    <Button
                        variant="danger"
                        loading={permanentDelete.isPending}
                        onClick={() => permanentDelete.mutate(id, { onSuccess: handleBack })}
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("users_page.permanentDelete")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}