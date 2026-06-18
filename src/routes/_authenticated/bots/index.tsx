import { useState, useEffect, useRef } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Plus, Bot, Crown, CheckCircle2 } from "lucide-react";
import { ClockCircle, LinkMinimalistic } from "@solar-icons/react";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { PlanLimitDialog } from "@/components/ui/plan-limit-dialog";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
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

function needsAttention(b: RegisteredBot): boolean {
    return b.groupId != null && (b.onboardingStatus === "warning" || b.onboardingStatus === "blocked");
}

function BotEmptyState({ plan, onAddBot }: {
    plan: string; onAddBot: () => void;
}) {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const isFree = plan === "FREE" || plan === "Free" || !plan;

    if (isFree) {
        return (
            <div>
                <EmptyState
                    icon={<Bot className="w-6 h-6" />}
                    title={t("bots.planGate.title")}
                    description={t("bots.planGate.desc")}
                    action={{ label: t("bots.planGate.viewPlans"), onClick: () => navigate({ to: "/plans" as any }) }}
                    className="py-10"
                />
                <div className="zk-card p-5 text-left">
                    <div className="flex items-center gap-2 mb-3">
                        <Crown className="w-4 h-4 text-zk-accent" />
                        <span className="text-zk-body-md text-zk">{t("bots.planGate.availableFrom")}</span>
                    </div>
                    <div className="space-y-2">
                        {[t("bots.planGate.feature1"), t("bots.planGate.feature2"), t("bots.planGate.feature3")].map((f) => (
                            <div key={f} className="flex items-center gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-zk-success shrink-0" />
                                <span className="text-zk-caption text-zk-secondary">{f}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div>
            <EmptyState
                icon={<Bot className="w-6 h-6" />}
                title={t("bots.empty.title")}
                description={t("bots.empty.desc")}
                action={{ label: t("bots.registerBot"), onClick: onAddBot }}
                className="py-10"
            />
            <div className="zk-card p-5 text-left space-y-2.5">
                {[t("bots.empty.step1"), t("bots.empty.step2"), t("bots.empty.step3")].map((step, i) => (
                    <div key={step} className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-zk-sm bg-zk-accent-tint flex items-center justify-center shrink-0">
                            <span className="text-[11px] font-bold text-zk-accent zk-tnum">{i + 1}</span>
                        </div>
                        <span className="text-zk-caption text-zk-secondary">{step}</span>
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

    const { data, isLoading, isError, isFetching, refetch } = useBots({ page: 0, size: 50, includeInactive: true });
    const { data: sub } = useMySubscription();
    const permanentDelete = usePermanentDeleteBot();
    const getLink = useGetManagedCreationLink();
    const poll = usePollPendingBot(pendingId, nativeState === "waiting");

    const bots = data?.content ?? [];
    const activeBots = bots.filter((b) => b.active);
    const inactiveBots = bots.filter((b) => !b.active);
    // Bots needing attention rise to the top (§10.2).
    const sortedActive = [...activeBots].sort((a, b) => Number(needsAttention(b)) - Number(needsAttention(a)));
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
        <PullToRefresh onRefresh={() => refetch()}>
        <div className={enterClass}>
            <div className="mb-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <h1 className="text-zk-title text-zk font-display">{t("bots.title")}</h1>
                    <p className="text-zk-body-md text-zk-secondary mt-1">
                        {bots.length > 1
                            ? t("bots.description_plural", { count: bots.length })
                            : bots.length === 1
                                ? t("bots.description_single")
                                : t("bots.description_empty")}
                    </p>
                </div>
                {bots.length > 0 && (
                    <Button size="sm" onClick={handleAddBot} loading={getLink.isPending} className="shrink-0">
                        <Plus className="w-4 h-4" />
                        {t("bots.registerBot")}
                    </Button>
                )}
            </div>

            {/* Native flow — waiting */}
            {nativeState === "waiting" && (
                <div className="mb-4 rounded-zk-lg border border-zk-accent/30 bg-zk-accent-tint p-4 flex items-center gap-3">
                    <div className="flex items-center gap-1.5 shrink-0">
                        {[0, 1, 2].map(i => (
                            <div key={i} className="w-1.5 h-1.5 rounded-full bg-zk-accent animate-bounce"
                                 style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-zk-body-md text-zk">{t("registerBot.nativeWaiting")}</p>
                        <p className="text-zk-caption text-zk-secondary">{t("registerBot.nativeWaitingDesc")}</p>
                    </div>
                    <button onClick={handleCancelNative}
                            className="text-zk-caption font-semibold text-zk-tertiary shrink-0">
                        {t("registerBot.nativeCancel")}
                    </button>
                </div>
            )}

            {/* Native flow — timeout/error */}
            {(nativeState === "timeout" || nativeState === "error") && (
                <div className="mb-4 rounded-zk-lg border border-zk-danger/25 bg-zk-danger-tint p-4 flex items-center gap-3">
                    <ClockCircle size={18} weight="BoldDuotone" className="text-zk-danger shrink-0" />
                    <p className="text-zk-body-md text-zk-danger flex-1">{t("registerBot.nativeTimeout")}</p>
                    <Button size="sm" onClick={handleAddBot} loading={getLink.isPending}>
                        {t("registerBot.nativeRetry")}
                    </Button>
                </div>
            )}

            {/* No Telegram linked — fallback notice */}
            {nativeState === "idle" && !hasTelegramId && !isSuper && bots.length > 0 && !isAtLimit && plan !== "FREE" && (
                <div className="mb-4 rounded-zk-lg border border-zk-warning/25 bg-zk-warning-tint p-3.5 flex items-start gap-3">
                    <LinkMinimalistic size={16} weight="BoldDuotone" className="text-zk-warning shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <p className="text-zk-caption font-semibold text-zk">{t("registerBot.noTelegramLinked")}</p>
                        <p className="text-[11px] text-zk-secondary mt-0.5">{t("registerBot.noTelegramLinkedDesc")}</p>
                    </div>
                    <Link to={"/profile" as any} className="text-zk-caption font-bold text-zk-warning shrink-0">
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

            {!isLoading && isError && bots.length === 0 && (
                <ErrorState onRetry={() => refetch()} retrying={isFetching} />
            )}

            {!isLoading && !isError && bots.length === 0 && (
                <BotEmptyState plan={plan} onAddBot={handleAddBot} />
            )}

            {!isLoading && bots.length > 0 && (
                <>
                    <div className="space-y-3">
                        {sortedActive.map((bot) => (
                            <BotCard key={bot.id} bot={bot} />
                        ))}
                    </div>

                    {inactiveBots.length > 0 && (
                        <div className="mt-6">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="flex-1 h-px bg-zk-border" />
                                <span className="zk-overline text-zk-tertiary px-2">
                                    {t("bots.deactivated")}
                                </span>
                                <div className="flex-1 h-px bg-zk-border" />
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
                    <p className="text-sm text-zk-secondary">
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
        </PullToRefresh>
    );
}
