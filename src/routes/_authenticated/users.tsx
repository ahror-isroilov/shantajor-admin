import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { UserPlus, Shield } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { PageSizeSelect } from "@/components/ui/page-size-select";
import {
    UserCard,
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
    type UserListParams,
} from "@/hooks";
import type { AdminUser, CreateAdminUser, UpdateAdminUser } from "@/lib/types";
import { useTranslation } from "react-i18next";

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

function UsersPage() {
    const { t } = useTranslation();
    const [params, setParams] = useState<UserListParams>({ page: 0, size: 10 });
    const { data, isLoading } = useAdminUsers(params);
    const createUser = useCreateAdminUser();
    const deleteUser = useDeleteAdminUser();

    const [dialog, setDialog] = useState<DialogState>({ type: "none" });

    const activeUser =
        dialog.type === "edit" ||
        dialog.type === "password" ||
        dialog.type === "delete"
            ? dialog.user
            : null;

    const updateUser = useUpdateAdminUser(activeUser?.id ?? 0);
    const changePassword = useChangePassword(activeUser?.id ?? 0);

    const closeDialog = () => setDialog({ type: "none" });

    const handleCreate = (data: CreateAdminUser) => {
        createUser.mutate(data, { onSuccess: closeDialog });
    };

    const handleEdit = (data: UpdateAdminUser) => {
        if (!activeUser) return;
        updateUser.mutate(data, { onSuccess: closeDialog });
    };

    const handleChangePassword = (password: string) => {
        if (!activeUser) return;
        changePassword.mutate({ password }, { onSuccess: closeDialog });
    };

    const handleDelete = () => {
        if (!activeUser) return;
        deleteUser.mutate(activeUser.id, { onSuccess: closeDialog });
    };

    const users = data?.content ?? [];
    const totalPages = data?.totalPages ?? 0;
    const totalElements = data?.totalElements ?? 0;

    return (
        <div className="animate-in">
            <PageHeader
                title={t("users.title")}
                description={
                    totalElements > 0
                        ? t("users_page.accounts", { count: totalElements })
                        : t("users.description")
                }
                action={
                    <div className="flex items-center gap-3">
                        <PageSizeSelect
                            value={params.size ?? 10}
                            onChange={(size) => setParams((p) => ({ ...p, size, page: 0 }))}
                        />
                        <Button
                            size="sm"
                            onClick={() => setDialog({ type: "create" })}
                        >
                            <UserPlus className="w-4 h-4" />
                            {t("users.addUser")}
                        </Button>
                    </div>
                }
            />

            {isLoading && (
                <div className="space-y-3">
                    <SkeletonCard />
                    <SkeletonCard />
                    <SkeletonCard />
                </div>
            )}

            {!isLoading && users.length === 0 && (
                <EmptyState
                    icon={<Shield className="w-6 h-6" />}
                    title={t("users.empty")}
                    description={t("users.emptyDesc")}
                    action={{
                        label: t("users.addUser"),
                        onClick: () => setDialog({ type: "create" }),
                    }}
                />
            )}

            {!isLoading && users.length > 0 && (
                <>
                    <div className="space-y-3">
                        {users.map((user, i) => (
                            <div
                                key={user.id}
                                className={`animate-in stagger-${Math.min(i + 1, 6)}`}
                            >
                                <UserCard
                                    user={user}
                                    onEdit={(u) => setDialog({ type: "edit", user: u })}
                                    onChangePassword={(u) =>
                                        setDialog({ type: "password", user: u })
                                    }
                                    onDelete={(u) => setDialog({ type: "delete", user: u })}
                                    onManageSubscription={(u) => setDialog({ type: "subscription", user: u })}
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

            <CreateUserDialog
                open={dialog.type === "create"}
                onClose={closeDialog}
                onSubmit={handleCreate}
                loading={createUser.isPending}
            />

            <EditUserDialog
                open={dialog.type === "edit"}
                onClose={closeDialog}
                user={activeUser}
                onSubmit={handleEdit}
                loading={updateUser.isPending}
            />

            <ChangePasswordDialog
                open={dialog.type === "password"}
                onClose={closeDialog}
                user={activeUser}
                onSubmit={handleChangePassword}
                loading={changePassword.isPending}
            />

            <DeleteUserDialog
                open={dialog.type === "delete"}
                onClose={closeDialog}
                user={activeUser}
                onConfirm={handleDelete}
                loading={deleteUser.isPending}
            />

            {dialog.type === "subscription" && (
                <ManageSubscriptionDialog
                    open
                    onClose={closeDialog}
                    user={dialog.user}
                />
            )}
        </div>
    );
}