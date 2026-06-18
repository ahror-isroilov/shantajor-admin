import { useState } from "react";
import { AltArrowLeft, AltArrowRight, Card2, CheckCircle, CrownStar, DangerTriangle, Eye, EyeClosed, KeyMinimalistic, LockPassword, TrashBinMinimalistic, UserRounded } from "@solar-icons/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { UpdateProfileSchema, SetPasswordSchema } from "@/lib/schemas";
import {
    useAccountProfile, useUpdateProfile, useSetPassword, useDeleteAccount,
} from "@/hooks";
import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth";
import { useHaptics } from "@/hooks/use-haptics";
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
            )}
        >
            <div className={cn(
                "w-9 h-9 rounded-zk-sm flex items-center justify-center shrink-0",
                danger
                    ? "bg-zk-danger-tint text-zk-danger"
                    : "bg-black/[0.05] dark:bg-white/[0.08] text-zk-secondary",
            )}>
                <Icon className="w-4 h-4" {...(danger ? { weight: "BoldDuotone" } : {})} />
            </div>
            <div className="flex-1 min-w-0">
                <p className={cn("text-zk-body-md leading-tight", danger ? "text-zk-danger" : "text-zk")}>
                    {label}
                </p>
                {sub && <p className="text-zk-caption text-zk-tertiary mt-0.5">{sub}</p>}
            </div>
            {chevron && <AltArrowRight size={16} className="text-zk-tertiary shrink-0" />}
        </button>
    );
}

function Divider() {
    return <div className="h-px bg-zk-border ml-[64px]" />;
}

/** Back header for the in-page sub-form sheets (nested, custom back per §10.3). */
function SheetBack({ title, onBack }: { title: string; onBack: () => void }) {
    const { t } = useTranslation();
    return (
        <div className="flex items-center gap-3 mb-2">
            <button onClick={onBack}
                    aria-label={t("common.back")}
                    className="w-9 h-9 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-zk-secondary hover:text-zk active:scale-90 transition-all shrink-0 zk-focus-ring"
            >
                <AltArrowLeft size={16} />
            </button>
            <h2 className="text-zk-h2 text-zk leading-tight">{title}</h2>
        </div>
    );
}

function ProfileForm({ onBack }: { onBack: () => void }) {
    const { t } = useTranslation();
    const { data: profile } = useAccountProfile();
    const updateProfile = useUpdateProfile();
    const isTelegram = profile?.authType === "TELEGRAM";
    const [discardOpen, setDiscardOpen] = useState(false);

    const form = useForm<UpdateProfile>({
        resolver: zodResolver(UpdateProfileSchema),
        mode: "onBlur",
        values: {
            displayName: profile?.displayName ?? "",
            username: profile?.username ?? "",
        },
    });

    const onSubmit = form.handleSubmit((data) => {
        updateProfile.mutate(data, { onSuccess: onBack });
    });

    // Discard-confirmation on unsaved edits (§10.7)
    const requestBack = () => {
        if (form.formState.isDirty) setDiscardOpen(true);
        else onBack();
    };

    return (
        <div className="space-y-5">
            <SheetBack title={t("account.profileSection")} onBack={requestBack} />
            <form onSubmit={onSubmit} className="space-y-4">
                <Input
                    label={t("account.displayName")}
                    placeholder={t("account.displayNamePlaceholder")}
                    error={form.formState.errors.displayName?.message}
                    {...form.register("displayName")}
                />
                <div className={cn(isTelegram && "opacity-50 pointer-events-none")}>
                    <Input
                        label={t("account.username")}
                        placeholder={t("account.usernamePlaceholder")}
                        hint={isTelegram ? t("account.usernameReadOnly") : undefined}
                        error={form.formState.errors.username?.message}
                        {...form.register("username")}
                    />
                </div>
                <Button
                    type="submit"
                    className="w-full"
                    loading={updateProfile.isPending}
                    disabled={!form.formState.isDirty}
                >
                    <CheckCircle size={16} />
                    {t("common.save")}
                </Button>
            </form>

            <DiscardDialog open={discardOpen} onClose={() => setDiscardOpen(false)} onDiscard={() => { setDiscardOpen(false); onBack(); }} />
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
    const [discardOpen, setDiscardOpen] = useState(false);

    const form = useForm<SetPassword>({
        resolver: zodResolver(SetPasswordSchema),
        mode: "onBlur",
        defaultValues: { currentPassword: "", newPassword: "" },
    });

    const onSubmit = form.handleSubmit((data) => {
        const payload: SetPassword = { newPassword: data.newPassword };
        if (hasPassword && data.currentPassword) payload.currentPassword = data.currentPassword;
        setPassword.mutate(payload, {
            onSuccess: () => { form.reset(); onBack(); },
        });
    });

    const requestBack = () => {
        if (form.formState.isDirty) setDiscardOpen(true);
        else onBack();
    };

    return (
        <div className="space-y-5">
            <SheetBack title={isTelegram && !hasPassword ? t("account.addPassword") : t("account.changePassword")} onBack={requestBack} />
            {isTelegram && !hasPassword && (
                <p className="text-sm text-zk-secondary">{t("account.addPasswordDesc")}</p>
            )}
            <form onSubmit={onSubmit} className="space-y-4">
                {hasPassword && (
                    <Input
                        label={t("account.currentPassword")}
                        type={showCurrent ? "text" : "password"}
                        placeholder="••••••••"
                        error={form.formState.errors.currentPassword?.message}
                        iconRight={showCurrent ? <EyeClosed size={16} /> : <Eye size={16} />}
                        iconRightLabel={t("common.togglePassword")}
                        onIconRightClick={() => setShowCurrent(v => !v)}
                        {...form.register("currentPassword")}
                    />
                )}
                <Input
                    label={t("account.newPassword")}
                    type={showNew ? "text" : "password"}
                    placeholder="••••••••"
                    error={form.formState.errors.newPassword?.message}
                    iconRight={showNew ? <EyeClosed size={16} /> : <Eye size={16} />}
                    iconRightLabel={t("common.togglePassword")}
                    onIconRightClick={() => setShowNew(v => !v)}
                    {...form.register("newPassword")}
                />
                <Button type="submit" className="w-full" loading={setPassword.isPending}>
                    <LockPassword size={16} />
                    {isTelegram && !hasPassword ? t("account.setPassword") : t("account.updatePassword")}
                </Button>
            </form>

            <DiscardDialog open={discardOpen} onClose={() => setDiscardOpen(false)} onDiscard={() => { setDiscardOpen(false); onBack(); }} />
        </div>
    );
}

function DiscardDialog({ open, onClose, onDiscard }: { open: boolean; onClose: () => void; onDiscard: () => void }) {
    const { t } = useTranslation();
    return (
        <Dialog open={open} onClose={onClose} panelClassName="animate-pop">
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("account.discardTitle")}</DialogTitle>
            </DialogHeader>
            <DialogBody>
                <DialogDescription>{t("account.discardDesc")}</DialogDescription>
            </DialogBody>
            <DialogFooter>
                <Button variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
                <Button variant="danger" onClick={onDiscard}>{t("account.discard")}</Button>
            </DialogFooter>
        </Dialog>
    );
}

function BillingRow({ to, icon: Icon, label, sub, iconClass }: {
    to: string; icon: React.ElementType; label: string; sub: string; iconClass: string;
}) {
    return (
        <Link to={to as any}
              onClick={() => sessionStorage.setItem("nav_dir", "forward")}
              className="flex items-center gap-3 w-full px-4 py-3.5 active:bg-black/[0.04] dark:active:bg-white/[0.06] transition-colors text-left"
        >
            <div className={cn("w-9 h-9 rounded-zk-sm flex items-center justify-center shrink-0", iconClass)}>
                <Icon size={16} />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-zk-body-md text-zk leading-tight">{label}</p>
                <p className="text-zk-caption text-zk-tertiary mt-0.5">{sub}</p>
            </div>
            <AltArrowRight size={16} className="text-zk-tertiary shrink-0" />
        </Link>
    );
}

function AccountPage() {
    const { t } = useTranslation();
    const { logout } = useAuth();
    const { impact } = useHaptics();
    const navigate = useNavigate();
    const { data: profile, isLoading } = useAccountProfile();
    const deleteAccount = useDeleteAccount();

    const [section, setSection] = useState<AccountSection>("main");
    const [enterDir, setEnterDir] = useState<"forward" | "back">("forward");
    const [deleteOpen, setDeleteOpen] = useState(false);

    // Read and clear the nav direction flag set by child pages going back
    const [pageEnterClass] = useState(() => {
        const dir = sessionStorage.getItem("nav_dir");
        if (dir) sessionStorage.removeItem("nav_dir");
        return dir === "back" ? "animate-slide-in-left" : "animate-slide-in-right";
    });

    const handleBack = () => {
        impact("light");
        sessionStorage.setItem("nav_dir", "back");
        navigate({ to: "/profile" as any });
    };

    const navigateTo = (target: AccountSection) => {
        setEnterDir("forward");
        setSection(target);
    };
    const navigateBack = () => {
        setEnterDir("back");
        setSection("main");
    };

    const slideClass = enterDir === "back" ? "animate-slide-in-left" : "animate-slide-in-right";

    if (isLoading) return (
        <div className="max-w-md space-y-3 animate-in">
            <Skeleton className="h-20 w-full rounded-zk-lg" />
            <Skeleton className="h-32 w-full rounded-zk-lg" />
            <Skeleton className="h-24 w-full rounded-zk-lg" />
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
        <div key="profile" className={cn("max-w-md pb-24 lg:pb-8", slideClass)}>
            <ProfileForm onBack={navigateBack} />
        </div>
    );

    if (section === "password") return (
        <div key="password" className={cn("max-w-md pb-24 lg:pb-8", slideClass)}>
            <PasswordForm onBack={navigateBack} />
        </div>
    );

    return (
        <div key="main" className={cn("max-w-md space-y-6 pb-24 lg:pb-10", pageEnterClass)}>

            {/* Mobile header — back is Telegram's native BackButton (§10.3), no custom chevron */}
            <div className="lg:hidden">
                <h1 className="text-zk-title text-zk font-display leading-tight">{t("account.title")}</h1>
            </div>

            {/* Desktop header — keeps a back link (no Telegram BackButton on web) */}
            <div className="hidden lg:block">
                <Button variant="ghost" size="sm" onClick={handleBack}>
                    <AltArrowLeft size={16} />
                    {t("profile.title")}
                </Button>
                <h1 className="text-zk-title text-zk font-display leading-tight mt-3">{t("account.title")}</h1>
            </div>

            {/* Identity header — @username · plan badge (standard badge pattern) */}
            <div className="flex items-center gap-2 flex-wrap px-1">
                <p className="text-zk-body-md text-zk-secondary">@{profile?.username}</p>
                {isTelegram && <Badge variant="default">Telegram</Badge>}
                <span className="text-zk-tertiary">·</span>
                <Badge variant="primary">{profile?.plan}</Badge>
            </div>

            {/* HISOB */}
            <div>
                <SectionHeader title={t("account.accountGroup")} />
                <Card padding="none" className="overflow-hidden">
                    <RowItem
                        icon={UserRounded}
                        label={t("account.profileSection")}
                        sub={displayName}
                        onPress={() => navigateTo("profile")}
                    />
                    <Divider />
                    <RowItem
                        icon={KeyMinimalistic}
                        label={isTelegram && !hasPassword ? t("account.addPassword") : t("account.changePassword")}
                        sub={hasPassword ? t("account.passwordSet") : t("account.noPassword")}
                        onPress={() => navigateTo("password")}
                    />
                </Card>
            </div>

            {/* TO'LOV */}
            <div>
                <SectionHeader title={t("profile.billing")} />
                <Card padding="none" className="overflow-hidden">
                    <BillingRow
                        to="/plans"
                        icon={CrownStar}
                        label={t("profile.viewPlans")}
                        sub={t("plans.subtitle")}
                        iconClass="bg-zk-accent-tint text-zk-accent"
                    />
                    <Divider />
                    <BillingRow
                        to="/subscription-history"
                        icon={Card2}
                        label={t("profile.billingHistory")}
                        sub={t("profile.planHistoryDesc")}
                        iconClass="bg-black/[0.05] dark:bg-white/[0.08] text-zk-secondary"
                    />
                </Card>
            </div>

            {/* XAVFLI ZONA — separated, danger-tinted, bottom of the flow (§10.3) */}
            <div>
                <SectionHeader title={t("account.dangerZone")} />
                <Card padding="none" className="overflow-hidden border-zk-danger/30">
                    <RowItem
                        icon={TrashBinMinimalistic}
                        label={t("account.deleteAccount")}
                        sub={t("account.deleteDesc")}
                        onPress={() => { impact("light"); setDeleteOpen(true); }}
                        danger
                    />
                </Card>
            </div>

            {/* Delete confirm — explains the 7-day grace window before firing (§10.3) */}
            <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setDeleteOpen(false)}>
                    <DialogTitle>{t("account.deleteConfirmTitle")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <div className="flex items-start gap-3 p-3 rounded-zk-md bg-zk-danger-tint mb-3">
                        <DangerTriangle size={16} className="text-zk-danger shrink-0" />
                        <p className="text-zk-caption text-zk-danger leading-relaxed">{t("account.deleteWarning")}</p>
                    </div>
                    <p className="text-sm text-zk-secondary">{t("account.deleteConfirmDesc")}</p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setDeleteOpen(false)}>{t("common.cancel")}</Button>
                    <Button variant="danger" loading={deleteAccount.isPending} onClick={onDeleteAccount}>
                        <TrashBinMinimalistic size={14} weight="BoldDuotone" />
                        {t("account.confirmDelete")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}
