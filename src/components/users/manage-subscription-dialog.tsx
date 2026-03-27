import { useState } from "react";
import { Crown, Calendar, FileText } from "lucide-react";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAssignSubscription, useCancelSubscription, useOwnerSubscription } from "@/hooks";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/lib/types";
import { useTranslation } from "react-i18next";

interface ManageSubscriptionDialogProps {
    user: AdminUser;
    open: boolean;
    onClose: () => void;
}

const PLANS = ["FREE", "PRO", "BUSINESS", "ENTERPRISE"] as const;
type PlanValue = typeof PLANS[number];

const PLAN_META: Record<PlanValue, { color: string; bg: string }> = {
    FREE:       { color: "text-text-secondary",  bg: "bg-black/[0.04] dark:bg-white/[0.06]" },
    PRO:        { color: "text-info",             bg: "bg-info-light dark:bg-info/15" },
    BUSINESS:   { color: "text-primary-500",      bg: "bg-primary-50 dark:bg-primary-500/15" },
    ENTERPRISE: { color: "text-warning",          bg: "bg-warning-light dark:bg-warning/15" },
};

function planLabel(plan: string) {
    return plan.charAt(0) + plan.slice(1).toLowerCase();
}

export function ManageSubscriptionDialog({ user, open, onClose }: ManageSubscriptionDialogProps) {
    const { t } = useTranslation();
    const ownerId = user.ownerId ?? user.id;
    const { data: currentSub, isLoading: subLoading } = useOwnerSubscription(ownerId);

    const [selectedPlan, setSelectedPlan] = useState<PlanValue>("FREE");
    const [expiresAt, setExpiresAt] = useState("");
    const [notes, setNotes] = useState("");
    const [showCancel, setShowCancel] = useState(false);

    const assign = useAssignSubscription(ownerId);
    const cancel = useCancelSubscription(ownerId);

    const handleAssign = () => {
        assign.mutate(
            {
                plan: selectedPlan,
                expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
                notes: notes || null,
            },
            { onSuccess: onClose },
        );
    };

    const handleCancel = () => {
        cancel.mutate(undefined, {
            onSuccess: () => { setShowCancel(false); onClose(); },
        });
    };

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("manage_subscription.title")}</DialogTitle>
            </DialogHeader>

            <DialogBody>
                <div className="space-y-5">
                    {/* User info + current plan */}
                    <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04]">
                        <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center text-primary-600 dark:text-primary-400 text-xs font-bold shrink-0">
                            {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-text-primary">{user.username}</p>
                            <p className="text-xs text-text-tertiary">Owner ID: {ownerId}</p>
                        </div>
                        <div className="text-right shrink-0">
                            {subLoading ? (
                                <div className="h-5 w-16 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse" />
                            ) : (
                                <>
                                    <p className="text-xs font-bold text-text-primary">
                                        {currentSub ? planLabel(currentSub.plan) : "Free"}
                                    </p>
                                    <p className={cn("text-[10px] font-semibold",
                                        currentSub?.status === "active" ? "text-success" : "text-text-tertiary"
                                    )}>
                                        {currentSub?.status ?? "active"}
                                    </p>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Plan selector */}
                    <div>
                        <p className="text-xs font-semibold text-text-tertiary uppercase tracking-widest mb-2">{t("users.manageSubscription.assignPlan")}</p>
                        <div className="grid grid-cols-2 gap-2">
                            {PLANS.map((plan) => {
                                const active = selectedPlan === plan;
                                const isCurrent = currentSub?.plan === plan && currentSub?.status === "active";
                                const meta = PLAN_META[plan];
                                return (
                                    <button key={plan} onClick={() => setSelectedPlan(plan)}
                                            className={cn(
                                                "flex items-center gap-2 px-4 py-3 rounded-2xl border-2 text-sm font-semibold transition-all active:scale-[0.98]",
                                                active
                                                    ? "border-primary-300 dark:border-primary-500/50 bg-primary-50 dark:bg-primary-500/10 text-primary-700 dark:text-primary-400"
                                                    : "border-transparent bg-black/[0.03] dark:bg-white/[0.04] text-text-secondary hover:text-text-primary",
                                            )}
                                    >
                                        <div className={cn("w-6 h-6 rounded-lg flex items-center justify-center shrink-0", meta.bg, meta.color)}>
                                            <Crown className="w-3.5 h-3.5" />
                                        </div>
                                        <span className="flex-1 text-left">{planLabel(plan)}</span>
                                        {isCurrent && (
                                            <span className="text-[9px] font-bold text-success bg-success-light dark:bg-success/15 px-1.5 py-0.5 rounded-full">now</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Expiry date */}
                    <div>
                        <p className="text-xs font-semibold text-text-tertiary uppercase tracking-widest mb-2">Expiry date (optional)</p>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
                            <input type="date" value={expiresAt} onChange={(e) => setExpiresAt(e.target.value)}
                                   className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] text-sm text-text-primary focus-ring focus:border-primary-300 appearance-none"
                            />
                        </div>
                        <p className="text-[11px] text-text-tertiary mt-1">Leave empty for an indefinite plan</p>
                    </div>

                    {/* Notes */}
                    <div>
                        <p className="text-xs font-semibold text-text-tertiary uppercase tracking-widest mb-2">Notes (optional)</p>
                        <div className="relative">
                            <FileText className="absolute left-3 top-3 w-4 h-4 text-text-tertiary pointer-events-none" />
                            <textarea value={notes} onChange={(e) => setNotes(e.target.value)}
                                      placeholder="e.g. Trial activated, paid via bank transfer"
                                      rows={2}
                                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] text-sm text-text-primary placeholder:text-text-tertiary focus-ring focus:border-primary-300 resize-none"
                            />
                        </div>
                    </div>

                    {/* Cancel danger zone */}
                    {!showCancel ? (
                        <button onClick={() => setShowCancel(true)} className="text-xs text-danger hover:underline">
                            Cancel current subscription
                        </button>
                    ) : (
                        <div className="px-4 py-3 rounded-2xl bg-danger-light dark:bg-danger/10 border border-danger/25 space-y-2">
                            <p className="text-sm font-semibold text-danger">Cancel subscription?</p>
                            <p className="text-xs text-text-secondary">This will immediately revert the user to the Free plan.</p>
                            <div className="flex gap-2">
                                <Button size="sm" variant="ghost" onClick={() => setShowCancel(false)}>Keep plan</Button>
                                <Button size="sm" variant="danger" loading={cancel.isPending} onClick={handleCancel}>Confirm cancel</Button>
                            </div>
                        </div>
                    )}
                </div>
            </DialogBody>

            <DialogFooter>
                <Button variant="ghost" onClick={onClose}>Close</Button>
                <Button loading={assign.isPending} onClick={handleAssign}>
                    <Crown className="w-4 h-4" />
                    Assign {planLabel(selectedPlan)}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}