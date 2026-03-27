import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogBody,
    DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CreateAdminUserSchema, UpdateAdminUserSchema } from "@/lib/schemas";
import type { AdminUser, CreateAdminUser, UpdateAdminUser } from "@/lib/types";
import { useTranslation } from "react-i18next";

// ── Create User Dialog ──────────────────────────────────────────────────────

interface CreateUserDialogProps {
    open: boolean;
    onClose: () => void;
    onSubmit: (data: CreateAdminUser) => void;
    loading?: boolean;
}

export function CreateUserDialog({
                                     open,
                                     onClose,
                                     onSubmit,
                                     loading,
                                 }: CreateUserDialogProps) {
    const { t } = useTranslation();
    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm<CreateAdminUser>({
        resolver: zodResolver(CreateAdminUserSchema),
        defaultValues: { role: "OWNER" },
    });

    const role = watch("role");

    useEffect(() => {
        if (open) reset({ role: "OWNER", username: "", password: "", ownerId: null });
    }, [open, reset]);

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("users_form.createTitle")}</DialogTitle>
                <DialogDescription>
                    Add a new dashboard account
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
                <DialogBody className="space-y-4">
                    <Input
                        label={t("users_form.username")}
                        placeholder="alomir_owner"
                        error={errors.username?.message}
                        {...register("username")}
                    />
                    <Input
                        label={t("users_form.password")}
                        type="password"
                        placeholder="••••••••"
                        error={errors.password?.message}
                        {...register("password")}
                    />
                    <Select
                        label={t("users_form.role")}
                        options={[
                            { value: "OWNER", label: "Owner" },
                            { value: "SUPER_ADMIN", label: "Super Admin" },
                        ]}
                        error={errors.role?.message}
                        {...register("role")}
                    />
                    {role === "OWNER" && (
                        <Input
                            label={t("users_form.telegramOwnerId")}
                            type="number"
                            placeholder="123456789"
                            hint={t("users_form.telegramOwnerIdHint")}
                            error={errors.ownerId?.message}
                            {...register("ownerId", { valueAsNumber: true })}
                        />
                    )}
                </DialogBody>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" loading={loading}>
                        Create
                    </Button>
                </DialogFooter>
            </form>
        </Dialog>
    );
}

// ── Edit User Dialog ────────────────────────────────────────────────────────

interface EditUserDialogProps {
    open: boolean;
    onClose: () => void;
    user: AdminUser | null;
    onSubmit: (data: UpdateAdminUser) => void;
    loading?: boolean;
}

export function EditUserDialog({
                                   open,
                                   onClose,
                                   user,
                                   onSubmit,
                                   loading,
                               }: EditUserDialogProps) {
    const { t } = useTranslation();
    const {
        register,
        handleSubmit,
        watch,
        reset,
        formState: { errors },
    } = useForm<UpdateAdminUser>({
        resolver: zodResolver(UpdateAdminUserSchema),
    });

    const role = watch("role");

    useEffect(() => {
        if (open && user) {
            reset({
                role: user.role,
                ownerId: user.ownerId,
                active: user.active,
            });
        }
    }, [open, user, reset]);

    if (!user) return null;

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("users_form.editTitle")}</DialogTitle>
                <DialogDescription>
                    Update {user.username}'s account
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)}>
                <DialogBody className="space-y-4">
                    <Select
                        label={t("users_form.role")}
                        options={[
                            { value: "OWNER", label: "Owner" },
                            { value: "SUPER_ADMIN", label: "Super Admin" },
                        ]}
                        error={errors.role?.message}
                        {...register("role")}
                    />
                    {role === "OWNER" && (
                        <Input
                            label={t("users_form.telegramOwnerId")}
                            type="number"
                            placeholder="123456789"
                            error={errors.ownerId?.message}
                            {...register("ownerId", { valueAsNumber: true })}
                        />
                    )}
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-text-primary">
                            Status
                        </label>
                        <label className="flex items-center gap-3 cursor-pointer">
                            <input
                                type="checkbox"
                                className="w-4 h-4 rounded border-border-subtle text-primary-500 focus-ring"
                                {...register("active")}
                            />
                            <span className="text-sm text-text-secondary">Account active</span>
                        </label>
                    </div>
                </DialogBody>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" loading={loading}>
                        Save
                    </Button>
                </DialogFooter>
            </form>
        </Dialog>
    );
}

// ── Change Password Dialog ──────────────────────────────────────────────────

interface ChangePasswordDialogProps {
    open: boolean;
    onClose: () => void;
    user: AdminUser | null;
    onSubmit: (password: string) => void;
    loading?: boolean;
}

export function ChangePasswordDialog({
                                         open,
                                         onClose,
                                         user,
                                         onSubmit,
                                         loading,
                                     }: ChangePasswordDialogProps) {
    const { t } = useTranslation();
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm<{ password: string; confirm: string }>({
        defaultValues: { password: "", confirm: "" },
    });

    useEffect(() => {
        if (open) reset({ password: "", confirm: "" });
    }, [open, reset]);

    if (!user) return null;

    const handleFormSubmit = (data: { password: string; confirm: string }) => {
        onSubmit(data.password);
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("users_form.changePasswordTitle")}</DialogTitle>
                <DialogDescription>
                    Set a new password for {user.username}
                </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit(handleFormSubmit)}>
                <DialogBody className="space-y-4">
                    <Input
                        label={t("users_form.newPassword")}
                        type="password"
                        placeholder="••••••••"
                        error={errors.password?.message}
                        {...register("password", {
                            required: t("users_form.passwordRequired"),
                            minLength: { value: 6, message: t("users_form.passwordMinLength") },
                        })}
                    />
                    <Input
                        label={t("users_form.confirmPassword")}
                        type="password"
                        placeholder="••••••••"
                        error={errors.confirm?.message}
                        {...register("confirm", {
                            required: t("users_form.confirmRequired"),
                            validate: (val, formValues) =>
                                val === formValues.password || t("users_form.passwordMismatch"),
                        })}
                    />
                </DialogBody>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button type="submit" loading={loading}>
                        Change Password
                    </Button>
                </DialogFooter>
            </form>
        </Dialog>
    );
}

// ── Delete Confirmation Dialog ──────────────────────────────────────────────

interface DeleteUserDialogProps {
    open: boolean;
    onClose: () => void;
    user: AdminUser | null;
    onConfirm: () => void;
    loading?: boolean;
}

export function DeleteUserDialog({
                                     open,
                                     onClose,
                                     user,
                                     onConfirm,
                                     loading,
                                 }: DeleteUserDialogProps) {
    const { t } = useTranslation();
    if (!user) return null;

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("users_form.deactivateTitle")}</DialogTitle>
            </DialogHeader>
            <DialogBody>
                <p className="text-sm text-text-secondary">
                    Are you sure you want to deactivate{" "}
                    <span className="font-semibold text-text-primary">
            {user.username}
          </span>
                    ? They will no longer be able to log in.
                </p>
            </DialogBody>
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={onClose}>
                    Cancel
                </Button>
                <Button variant="danger" onClick={onConfirm} loading={loading}>
                    Deactivate
                </Button>
            </DialogFooter>
        </Dialog>
    );
}