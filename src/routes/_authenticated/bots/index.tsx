import {useState} from "react";
import {createFileRoute, Link} from "@tanstack/react-router";
import {Plus, Bot, Crown, Zap, Lock, CheckCircle2} from "lucide-react";
import {PageHeader} from "@/components/ui/page-header";
import {Button} from "@/components/ui/button";
import {SkeletonCard} from "@/components/ui/skeleton";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import {BotCard} from "@/components/bots";
import {useBots, usePermanentDeleteBot, useMySubscription} from "@/hooks";
import {useTranslation} from "react-i18next";
import type {RegisteredBot} from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/")({
    component: BotsPage,
});

function BotEmptyState({plan}: { plan: string }) {
    const {t} = useTranslation();
    const isFree = plan === "FREE" || plan === "Free" || !plan;

    if (isFree) {
        return (
            <div className="flex flex-col items-center text-center px-4 py-10">
                {/* Icon with lock overlay */}
                <div className="relative mb-6">
                    <div
                        className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-500/20 dark:to-primary-500/10 flex items-center justify-center">
                        <Bot className="w-9 h-9 text-primary-400"/>
                    </div>
                    <div
                        className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-warning flex items-center justify-center shadow-md">
                        <Lock className="w-3.5 h-3.5 text-white"/>
                    </div>
                </div>

                <h2 className="text-lg font-bold text-text-primary font-display mb-1">
                    {t("bots.planGate.title")}
                </h2>
                <p className="text-sm text-text-secondary max-w-xs mb-6">
                    {t("bots.planGate.desc")}
                </p>

                {/* Plan gate card */}
                <div
                    className="w-full max-w-sm rounded-3xl bg-gradient-to-br from-warning/10 to-primary-500/5 dark:from-warning/15 dark:to-primary-500/10 border border-warning/20 p-5 mb-6 text-left">
                    <div className="flex items-center gap-2 mb-3">
                        <Crown className="w-4 h-4 text-warning"/>
                        <span className="text-sm font-bold text-text-primary">{t("bots.planGate.availableFrom")}</span>
                    </div>
                    <div className="space-y-2">
                        {[
                            t("bots.planGate.feature1"),
                            t("bots.planGate.feature2"),
                            t("bots.planGate.feature3"),
                        ].map((f) => (
                            <div key={f} className="flex items-center gap-2">
                                <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0"/>
                                <span className="text-xs text-text-secondary">{f}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <Link to={"/plans" as any}>
                    <Button>
                        <Crown className="w-4 h-4"/>
                        View Plans
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center text-center px-4 py-10">
            <div className="relative mb-6">
                <div
                    className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-primary-50 dark:from-primary-500/20 dark:to-primary-500/10 flex items-center justify-center">
                    <Bot className="w-9 h-9 text-primary-400"/>
                </div>
                <div
                    className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary-500 flex items-center justify-center shadow-md">
                    <Zap className="w-3.5 h-3.5 text-white"/>
                </div>
            </div>

            <h2 className="text-lg font-bold text-text-primary font-display mb-1">
                {t("bots.empty.title")}
            </h2>
            <p className="text-sm text-text-secondary max-w-xs mb-6">
                {t("bots.empty.desc")}
            </p>

            <div
                className="w-full max-w-sm rounded-3xl bg-black/[0.025] dark:bg-white/[0.04] border border-border-subtle p-5 mb-6 text-left space-y-2">
                {[
                    t("bots.empty.step1"),
                    t("bots.empty.step2"),
                    t("bots.empty.step3"),
                ].map((step, i) => (
                    <div key={step} className="flex items-center gap-3">
                        <div
                            className="w-5 h-5 rounded-full bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
                            <span className="text-[10px] font-bold text-primary-500">{i + 1}</span>
                        </div>
                        <span className="text-xs text-text-secondary">{step}</span>
                    </div>
                ))}
            </div>

            <Link to="/bots/new">
                <Button>
                    <Plus className="w-4 h-4"/>
                    Register Bot
                </Button>
            </Link>
        </div>
    );
}

function BotsPage() {
    const {t} = useTranslation();
    const [confirmDelete, setConfirmDelete] = useState<RegisteredBot | null>(null);

    const {data, isLoading} = useBots({page: 0, size: 50, includeInactive: true});
    const {data: sub} = useMySubscription();
    const permanentDelete = usePermanentDeleteBot();

    const bots = data?.content ?? [];
    const activeBots = bots.filter((b) => b.active);
    const inactiveBots = bots.filter((b) => !b.active);
    const plan = sub?.plan ?? "FREE";

    const handlePermanentDelete = () => {
        if (!confirmDelete) return;
        permanentDelete.mutate(confirmDelete.id, {
            onSuccess: () => setConfirmDelete(null),
        });
    };

    return (
        <div className="animate-in">
            <PageHeader
                title={t("bots.title")}
                description={
                    bots.length > 0
                        ? `${bots.length} bot${bots.length !== 1 ? "s" : ""} registered`
                        : t("bots.description_empty")
                }
                action={
                    bots.length > 0 ? (
                        <Link to="/bots/new">
                            <Button size="sm">
                                <Plus className="w-4 h-4"/>
                                Register Bot
                            </Button>
                        </Link>
                    ) : undefined
                }
            />

            {isLoading && (
                <div className="space-y-3">
                    <SkeletonCard/>
                    <SkeletonCard/>
                </div>
            )}

            {!isLoading && bots.length === 0 && (
                <BotEmptyState plan={plan}/>
            )}

            {!isLoading && bots.length > 0 && (
                <>
                    <div className="space-y-3">
                        {activeBots.map((bot, i) => (
                            <div key={bot.id} className={`animate-in stagger-${Math.min(i + 1, 6)}`}>
                                <BotCard bot={bot}/>
                            </div>
                        ))}
                    </div>

                    {inactiveBots.length > 0 && (
                        <div className="mt-6">
                            <div className="flex items-center gap-2 mb-3">
                                <div className="flex-1 h-px bg-border-subtle dark:bg-white/[0.08]"/>
                                <span
                                    className="text-[11px] font-semibold uppercase tracking-widest text-text-tertiary px-2">
                  Deactivated
                </span>
                                <div className="flex-1 h-px bg-border-subtle dark:bg-white/[0.08]"/>
                            </div>
                            <div className="space-y-3">
                                {inactiveBots.map((bot) => (
                                    <div key={bot.id}>
                                        <BotCard bot={bot} onPermanentDeleteConfirm={setConfirmDelete}/>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}

            <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setConfirmDelete(null)}>
                    <DialogTitle>Delete permanently</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-text-secondary">
                        This will permanently remove{" "}
                        <span className="font-semibold text-text-primary">
              @{confirmDelete?.botUsername}
            </span>{" "}
                        {t("bots.deleteConfirm.desc", {username: confirmDelete?.botUsername ?? ""})}
                    </p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Cancel</Button>
                    <Button variant="danger" loading={permanentDelete.isPending} onClick={handlePermanentDelete}>
                        Delete permanently
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}