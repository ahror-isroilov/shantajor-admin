import { useState, useEffect, useRef } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Plus, Bot, Crown, Zap, Lock, CheckCircle2 } from "lucide-react";
import { ClockCircle, LinkMinimalistic } from "@solar-icons/react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/ui/skeleton";
import { PlanLimitDialog } from "@/components/ui/plan-limit-dialog";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody,  DialogFooter,
} from "@/components/ui/dialog";
import { BotCard } from "@/components/bots";
import {
    useBots, usePermanentDeleteBot, useMySubscription, useTabTransition,
    useGetManagedCreationLink, usePollPendingBot,
} from "@/hooks";
import { useAuth } from "@/lib/auth";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import type { RegisteredBot } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/")({
    component: BotsPage,
});

const POLL_TIMEOUT_MS = 10 * 60 * 1000;

type NativeState = "idle" | "waiting" | "timeout" | "error";

function BotEmptyState({ plan }: { plan: string }) {
    const { t } = useTranslation();
    const isFree = plan === "FREE" || plan === "Free" || !plan;

    if (isFree) {
        return (
            <div className="flex flex-col items-center text-center px-4 py-10">
                <div className="relative mb-6">
                    <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-500/20 dark:to-primary-500/10 flex items-center justify-center">
                        <Bot className="w-9 h-9 text-primary-400" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-warning flex items-center justify-center shadow-md">
                        <Lock className="w-3.5 h-3.5 text-white" />
                    </div>
                </div>
                <h2 className="text-lg font-bold text-text-primary font-display mb-1">{t("bots.planGate.title")}</h2>
                <p className="text-sm text-text-secondary max-w-xs mb-6">{t("bots.planGate.desc")}</p>
                <div className="w-full max-w-sm rounded-3xl bg-gradient-to-br from-warning/10 to-primary-500/5 dark:from-warning/15 dark:to-primary-500/10 border border-warning/20 p-5 mb-6 text-left">
                    <div className="flex items-center gap-2 mb-3">
                        <Crown className="w-4 h-4 text-warning" />
                        <span className="text-sm font-bold text-text-primary">{t("bots.planGate.availableFrom")}</span>
                    </div>
                    <div className="space-y-2">
                        {[t("bots.planGate.feature1"), t("bots.planGate.feature2"), t("bots.planGate.feature3")].map((f) => (
                            <div key={f} className="flex items-center gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" />
                                <span className="text-xs text-text-secondary">{f}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <Link to={"/plans" as any}>
                    <Button><Crown className="w-4 h-4" />{t("bots.planGate.viewPlans")}</Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center text-center px-4 py-10">
            <div className="relative mb-6">
                <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-500/20 dark:to-primary-500/10 flex items-center justify-center">
                    <Bot className="w-9 h-9 text-primary-400" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center shadow-md">
                    <Zap className="w-3.5 h-3.5 text-white" />
                </div>
            </div>
            <h2 className="text-lg font-bold text-text-primary font-display mb-1">{t("bots.empty.title")}</h2>
            <p className="text-sm text-text-secondary max-w-xs mb-6">{t("bots.empty.desc")}</p>
            <div className="w-full max-w-sm rounded-3xl bg-black/[0.025] dark:bg-white/[0.04] border border-border-subtle p-5 mb-6 text-left space-y-2">
                {[t("bots.empty.step1"), t("bots.empty.step2"), t("bots.empty.step3")].map((step, i) => (
                    <div key={step} className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
                            <span className="text-[10px] font-bold text-primary-500">{i + 1}</span>
                        </div>
                        <span className="text-xs text-text-secondary">{step}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function BotsPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [confirmDelete, setConfirmDelete] = useState<RegisteredBot | null>(null);
    const [showLimitDialog, setShowLimitDialog] = useState(false);
    const [nativeState, setNativeState] = useState<NativeState>("idle");
    const [pendingId, setPendingId] = useState<string | null>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const enterClass = useTabTransition(2);

    const { data, isLoading } = useBots({ page: 0, size: 50, includeInactive: true });
    const { data: sub } = useMySubscription();
    const permanentDelete = usePermanentDeleteBot();
    const getLink = useGetManagedCreationLink();
    const poll = usePollPendingBot(pendingId, nativeState === "waiting");

    const bots = data?.content ?? [];
    const activeBots = bots.filter((b) => b.active);
    const inactiveBots = bots.filter((b) => !b.active);
    const plan = sub?.plan ?? "FREE";
    const maxBots = sub?.limits?.maxBots ?? 0;
    const isSuper = user?.role === "SUPER_ADMIN";
    const hasTelegramId = !!user?.ownerId;
    const isAtLimit = !isSuper && maxBots > 0 && activeBots.length >= maxBots;

    useEffect(() => {
        if (poll.data?.status === "ready" && poll.data.botId) {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            setPendingId(null);
            setNativeState("idle");
            toast.success(t("registerBot.nativeSuccess"));
            navigate({ to: "/bots/$botId", params: { botId: String(poll.data.botId) } });
        }
    }, [poll.data, navigate, t]);

    const handleAddBot = async () => {
        if (!isSuper && plan === "FREE") {
            setShowLimitDialog(true);
            return;
        }
        if (isAtLimit) {
            setShowLimitDialog(true);
            return;
        }
        if (!hasTelegramId) {
            navigate({ to: "/bots/new" as any });
            return;
        }
        try {
            const { link, pendingId: pid } = await getLink.mutateAsync();
            setPendingId(pid);
            setNativeState("waiting");
            window.Telegram?.WebApp?.openTelegramLink?.(link) ?? window.open(link, "_blank");
            timeoutRef.current = setTimeout(() => {
                setPendingId(null);
                setNativeState("timeout");
            }, POLL_TIMEOUT_MS);
        } catch {
            setNativeState("error");
        }
    };

    const handleCancelNative = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setPendingId(null);
        setNativeState("idle");
    };

    const handlePermanentDelete = () => {
        if (!confirmDelete) return;
        permanentDelete.mutate(confirmDelete.id, { onSuccess: () => setConfirmDelete(null) });
    };

    const requiredPlan = plan === "FREE" ? "PRO" : "ENTERPRISE";

    return (
        <div className={enterClass}>
            <PageHeader
                title={t("bots.title")}
                description={
                    bots.length > 1
                        ? t("bots.description_plural", { count: bots.length })
                        : bots.length === 1
                            ? t("bots.description_single")
                            : t("bots.description_empty")
                }
                action={
                    bots.length > 0 ? (
                        <Button size="sm" onClick={handleAddBot} loading={getLink.isPending}>
                            <Plus className="w-4 h-4" />
                            {t("bots.registerBot")}
                        </Button>
                    ) : undefined
                }
            />

            {/* Native flow — waiting overlay card */}
            {nativeState === "waiting" && (
                <div className="mb-4 rounded-3xl border border-primary-200 dark:border-primary-500/30 bg-primary-50 dark:bg-primary-500/10 p-4 flex items-center gap-3">
                    <div className="flex items-center gap-1.5 shrink-0">
                        {[0, 1, 2].map(i => (
                            <div key={i} className="w-1.5 h-1.5 rounded-full bg-primary-400 animate-bounce"
                                 style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary">{t("registerBot.nativeWaiting")}</p>
                        <p className="text-xs text-text-secondary">{t("registerBot.nativeWaitingDesc")}</p>
                    </div>
                    <button onClick={handleCancelNative}
                            className="text-xs font-semibold text-text-tertiary hover:text-text-secondary shrink-0">
                        {t("registerBot.nativeCancel")}
                    </button>
                </div>
            )}

            {/* Native flow — timeout/error */}
            {(nativeState === "timeout" || nativeState === "error") && (
                <div className="mb-4 rounded-3xl border border-red-100 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 p-4 flex items-center gap-3">
                    <ClockCircle size={18} weight="BoldDuotone" className="text-red-500 shrink-0" />
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400 flex-1">{t("registerBot.nativeTimeout")}</p>
                    <Button size="sm" onClick={handleAddBot} loading={getLink.isPending}>
                        {t("registerBot.nativeRetry")}
                    </Button>
                </div>
            )}

            {/* No Telegram linked — fallback notice (only shown when at start and no tg) */}
            {nativeState === "idle" && !hasTelegramId && !isSuper && bots.length > 0 && !isAtLimit && plan !== "FREE" && (
                <div className="mb-4 rounded-3xl border border-amber-100 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 p-3.5 flex items-start gap-3">
                    <LinkMinimalistic size={16} weight="BoldDuotone" className="text-amber-500 shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">{t("registerBot.noTelegramLinked")}</p>
                        <p className="text-[11px] text-amber-600 dark:text-amber-500 mt-0.5">{t("registerBot.noTelegramLinkedDesc")}</p>
                    </div>
                    <Link to={"/profile" as any} className="text-xs font-bold text-amber-700 dark:text-amber-400 underline underline-offset-2 shrink-0">
                        {t("registerBot.connectTelegram")}
                    </Link>
                </div>
            )}

            {isLoading && (
                <div className="space-y-3">
                    <SkeletonCard />
                    <SkeletonCard />
                </div>
            )}

            {!isLoading && bots.length === 0 && <BotEmptyState plan={plan} />}

            {!isLoading && bots.length > 0 && (
                <>
                    <div className="space-y-3">
                        {activeBots.map((bot) => (
                            <BotCard key={bot.id} bot={bot} />
                        ))}
                    </div>

                    {inactiveBots.length > 0 && (
                        <div className="mt-6">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="flex-1 h-px bg-border-subtle dark:bg-white/[0.08]" />
                                <span className="text-[11px] font-semibold uppercase tracking-widest text-text-tertiary px-2">
                                    {t("bots.deactivated")}
                                </span>
                                <div className="flex-1 h-px bg-border-subtle dark:bg-white/[0.08]" />
                            </div>
                            <div className="space-y-3">
                                {inactiveBots.map((bot) => (
                                    <BotCard key={bot.id} bot={bot} onPermanentDeleteConfirm={setConfirmDelete} />
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Plan limit dialog */}
            <PlanLimitDialog
                open={showLimitDialog}
                onClose={() => setShowLimitDialog(false)}
                limitType="BOT_LIMIT"
                currentPlan={plan}
                requiredPlan={requiredPlan}
            />

            {/* Permanent delete confirm */}
            <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setConfirmDelete(null)}>
                    <DialogTitle>{t("bots.deleteConfirm.title")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-text-secondary">
                        {t("bots.deleteConfirm.desc", { username: confirmDelete?.botUsername ?? "" })}
                    </p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setConfirmDelete(null)}>{t("bots.deleteConfirm.cancel")}</Button>
                    <Button variant="danger" loading={permanentDelete.isPending} onClick={handlePermanentDelete}>
                        {t("bots.deleteConfirm.deleteBtn")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}