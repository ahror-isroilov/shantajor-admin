import { useState, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
    ChevronRight, Lock, Trash2, Eye, EyeOff,
    AlertTriangle, Check, KeyRound, UserCircle, ArrowLeft,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import { UpdateProfileSchema, SetPasswordSchema } from "@/lib/schemas";
import {
    useAccountProfile, useUpdateProfile, useSetPassword, useDeleteAccount,
} from "@/hooks";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { Crown, CreditCard as CreditCardIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { UpdateProfile, SetPassword } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/account")({
    component: AccountPage,
});

type AccountSection = "main" | "profile" | "password";

function RowItem({ icon: Icon, label, sub, onPress, danger, chevron = true }: {
    icon: React.ElementType;
    label: string;
    sub?: string;
    onPress?: () => void;
    danger?: boolean;
    chevron?: boolean;
}) {
    return (
        <button
            type="button"
            onClick={onPress}
            className={cn(
                "flex items-center gap-3 w-full px-4 py-3.5 transition-colors active:bg-black/[0.04] dark:active:bg-white/[0.06] text-left",
                danger ? "text-danger" : "text-text-primary",
            )}
        >
            <div className={cn(
                "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
                danger
                    ? "bg-danger/10 text-danger"
                    : "bg-black/[0.05] dark:bg-white/[0.08] text-text-secondary",
            )}>
                <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium leading-tight", danger ? "text-danger" : "text-text-primary")}>
                    {label}
                </p>
                {sub && <p className="text-[11px] text-text-tertiary mt-0.5">{sub}</p>}
            </div>
            {chevron && <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />}
        </button>
    );
}

function Divider() {
    return <div className="h-px bg-black/[0.05] dark:bg-white/[0.07] ml-[60px]" />;
}

function GroupCard({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-3xl bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden">
            {children}
        </div>
    );
}

function ProfileForm({ onBack }: { onBack: () => void }) {
    const { t } = useTranslation();
    const { data: profile } = useAccountProfile();
    const updateProfile = useUpdateProfile();
    const isTelegram = profile?.authType === "TELEGRAM";

    const form = useForm<UpdateProfile>({
        resolver: zodResolver(UpdateProfileSchema),
        values: {
            displayName: profile?.displayName ?? "",
            username: profile?.username ?? "",
        },
    });

    const onSubmit = form.handleSubmit((data) => {
        updateProfile.mutate(data, { onSuccess: onBack });
    });

    return (
        <div className="animate-in space-y-5">
            <div className="flex items-center gap-3 mb-2">
                <button onClick={onBack}
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-lg font-bold text-text-primary leading-tight">{t("account.profileSection")}</h2>
            </div>
            <form onSubmit={onSubmit} className="space-y-4">
                <Input
                    label={t("account.displayName")}
                    placeholder={t("account.displayNamePlaceholder")}
                    {...form.register("displayName")}
                />
                <div className={cn(isTelegram && "opacity-50 pointer-events-none")}>
                    <Input
                        label={t("account.username")}
                        placeholder={t("account.usernamePlaceholder")}
                        hint={isTelegram ? t("account.usernameReadOnly") : undefined}
                        {...form.register("username")}
                    />
                </div>
                <Button
                    type="submit"
                    className="w-full"
                    loading={updateProfile.isPending}
                    disabled={!form.formState.isDirty}
                >
                    <Check className="w-4 h-4" />
                    {t("common.save")}
                </Button>
            </form>
        </div>
    );
}

function PasswordForm({ onBack }: { onBack: () => void }) {
    const { t } = useTranslation();
    const { data: profile } = useAccountProfile();
    const setPassword = useSetPassword();
    const hasPassword = profile?.hasPassword ?? false;
    const isTelegram = profile?.authType === "TELEGRAM";
    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);

    const form = useForm<SetPassword>({
        resolver: zodResolver(SetPasswordSchema),
        defaultValues: { currentPassword: "", newPassword: "" },
    });

    const onSubmit = form.handleSubmit((data) => {
        const payload: SetPassword = { newPassword: data.newPassword };
        if (hasPassword && data.currentPassword) payload.currentPassword = data.currentPassword;
        setPassword.mutate(payload, {
            onSuccess: () => { form.reset(); onBack(); },
        });
    });

    return (
        <div className="animate-in space-y-5">
            <div className="flex items-center gap-3 mb-2">
                <button onClick={onBack}
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <h2 className="text-lg font-bold text-text-primary leading-tight">
                    {isTelegram && !hasPassword ? t("account.addPassword") : t("account.changePassword")}
                </h2>
            </div>
            {isTelegram && !hasPassword && (
                <p className="text-sm text-text-secondary">{t("account.addPasswordDesc")}</p>
            )}
            <form onSubmit={onSubmit} className="space-y-4">
                {hasPassword && (
                    <Input
                        label={t("account.currentPassword")}
                        type={showCurrent ? "text" : "password"}
                        placeholder="••••••••"
                        iconRight={showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        onIconRightClick={() => setShowCurrent(v => !v)}
                        {...form.register("currentPassword")}
                    />
                )}
                <Input
                    label={t("account.newPassword")}
                    type={showNew ? "text" : "password"}
                    placeholder="••••••••"
                    error={form.formState.errors.newPassword?.message}
                    iconRight={showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    onIconRightClick={() => setShowNew(v => !v)}
                    {...form.register("newPassword")}
                />
                <Button type="submit" className="w-full" loading={setPassword.isPending}>
                    <Lock className="w-4 h-4" />
                    {isTelegram && !hasPassword ? t("account.setPassword") : t("account.updatePassword")}
                </Button>
            </form>
        </div>
    );
}

function AccountPage() {
    const { t } = useTranslation();
    const { logout } = useAuth();
    const navigate = useNavigate();
    const { data: profile, isLoading } = useAccountProfile();
    const deleteAccount = useDeleteAccount();

    const [section, setSection] = useState<AccountSection>("main");
    const [animState, setAnimState] = useState<"in" | "out">("in");
    const [deleteOpen, setDeleteOpen] = useState(false);
    const pendingSection = useRef<AccountSection | null>(null);

    const handleBack = () => {
        setAnimState("out");
        setTimeout(() => navigate({ to: "/profile" as any }), 200);
    };

    const navigateTo = (target: AccountSection, _dir?: string) => {
        pendingSection.current = target;
        setAnimState("out");
        setTimeout(() => {
            setSection(pendingSection.current!);
            setAnimState("in");
        }, 200);
    };
    const navigateBack = () => navigateTo("main");

    const slideClass = animState === "out" ? "animate-slide-out-right" : "animate-slide-in-right";

    if (isLoading) return (
        <div className="max-w-md space-y-3 animate-in">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
    );

    const isTelegram = profile?.authType === "TELEGRAM";
    const hasPassword = profile?.hasPassword ?? false;
    const displayName = profile?.displayName || profile?.telegramName || profile?.username || "—";

    const onDeleteAccount = () => {
        deleteAccount.mutate(undefined, {
            onSuccess: (data) => {
                if (data?.scheduledDeleteAt) {
                    localStorage.setItem("zyrak_delete_at", data.scheduledDeleteAt);
                }
                logout();
            },
            onError: () => toast.error(t("account.deleteFailed")),
        });
    };

    if (section === "profile") return (
        <div className={cn("max-w-md", slideClass)}>
            <ProfileForm onBack={navigateBack} />
        </div>
    );

    if (section === "password") return (
        <div className={cn("max-w-md", slideClass)}>
            <PasswordForm onBack={navigateBack} />
        </div>
    );

    return (
        <div className={cn("max-w-md space-y-6 pb-10", slideClass)}>

            {/* Back button + page title */}
            <div className="flex items-center gap-3 mb-2">
                <button
                    onClick={handleBack}
                    className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <h1 className="text-lg font-bold text-text-primary leading-tight">{t("account.title")}</h1>
            </div>

            {/* Identity header — username + plan inline only */}
            <div className="px-1">
                <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm text-text-tertiary">@{profile?.username}</p>
                    {isTelegram && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#2AABEE]/15 text-[#1D8DC0]">
                            Telegram
                        </span>
                    )}
                    <Badge variant="neutral">{profile?.plan}</Badge>
                </div>
            </div>

            {/* Profile & security group */}
            <GroupCard>
                <RowItem
                    icon={UserCircle}
                    label={t("account.profileSection")}
                    sub={displayName}
                    onPress={() => navigateTo("profile")}
                />
                <Divider />
                <RowItem
                    icon={KeyRound}
                    label={isTelegram && !hasPassword ? t("account.addPassword") : t("account.changePassword")}
                    sub={hasPassword ? t("account.passwordSet") : t("account.noPassword")}
                    onPress={() => navigateTo("password")}
                />
            </GroupCard>

            {/* Billing group */}
            <div>
                <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-1.5">
                    {t("profile.billing")}
                </p>
                <GroupCard>
                    <Link to={"/plans" as any}
                          className="flex items-center gap-3 w-full px-4 py-3.5 active:bg-black/[0.04] dark:active:bg-white/[0.06] transition-colors text-left"
                    >
                        <div className="w-8 h-8 rounded-xl bg-warning-light dark:bg-warning/15 flex items-center justify-center shrink-0">
                            <Crown className="w-4 h-4 text-warning" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-primary leading-tight">{t("profile.viewPlans")}</p>
                            <p className="text-[11px] text-text-tertiary">{t("plans.subtitle")}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />
                    </Link>
                    <Divider />
                    <Link to={"/subscription-history" as any}
                          className="flex items-center gap-3 w-full px-4 py-3.5 active:bg-black/[0.04] dark:active:bg-white/[0.06] transition-colors text-left"
                    >
                        <div className="w-8 h-8 rounded-xl bg-info-light dark:bg-info/15 flex items-center justify-center shrink-0">
                            <CreditCardIcon className="w-4 h-4 text-info" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-text-primary leading-tight">{t("profile.billingHistory")}</p>
                            <p className="text-[11px] text-text-tertiary">{t("profile.planHistoryDesc")}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0" />
                    </Link>
                </GroupCard>
            </div>

            {/* Danger group */}
            <div>
                <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1 mb-1.5">
                    {t("account.dangerZone")}
                </p>
                <GroupCard>
                    <RowItem
                        icon={Trash2}
                        label={t("account.deleteAccount")}
                        sub={t("account.deleteDesc")}
                        onPress={() => setDeleteOpen(true)}
                        danger
                    />
                </GroupCard>
            </div>

            {/* Delete confirm */}
            <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setDeleteOpen(false)}>
                    <DialogTitle>{t("account.deleteConfirmTitle")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 mb-3">
                        <AlertTriangle className="w-4 h-4 text-danger shrink-0 mt-0.5" />
                        <p className="text-xs text-danger leading-relaxed">{t("account.deleteWarning")}</p>
                    </div>
                    <p className="text-sm text-text-secondary">{t("account.deleteConfirmDesc")}</p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setDeleteOpen(false)}>{t("common.cancel")}</Button>
                    <Button variant="danger" loading={deleteAccount.isPending} onClick={onDeleteAccount}>
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("account.confirmDelete")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}