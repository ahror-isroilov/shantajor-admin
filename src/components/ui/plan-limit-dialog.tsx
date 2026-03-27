import { Link } from "@tanstack/react-router";
import { Crown, ArrowRight, Users2, Bot, Scroll, Palette, Wand2 } from "lucide-react";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";

type LimitType =
    | "GROUP_LIMIT"
    | "BOT_LIMIT"
    | "DIRECTIVES"
    | "PERSONA_TYPES"
    | "CUSTOM_PERSONA"
    | "BOT_ANALYTICS";

interface PlanLimitDialogProps {
    open: boolean;
    onClose: () => void;
    limitType: LimitType | null;
    currentPlan: string;
    requiredPlan: string;
}

const LIMIT_ICONS: Record<LimitType, { icon: React.ElementType; color: string; bg: string }> = {
    GROUP_LIMIT:   { icon: Users2,  color: "text-primary-500", bg: "bg-primary-50 dark:bg-primary-500/15" },
    BOT_LIMIT:     { icon: Bot,     color: "text-info",        bg: "bg-info-light dark:bg-info/15" },
    DIRECTIVES:    { icon: Scroll,  color: "text-warning",     bg: "bg-warning-light dark:bg-warning/15" },
    PERSONA_TYPES: { icon: Palette, color: "text-success",     bg: "bg-success-light dark:bg-success/15" },
    CUSTOM_PERSONA:{ icon: Wand2,   color: "text-primary-500", bg: "bg-primary-50 dark:bg-primary-500/15" },
    BOT_ANALYTICS: { icon: Crown,   color: "text-warning",     bg: "bg-warning-light dark:bg-warning/15" },
};

const PLAN_ORDER = ["FREE", "PRO", "BUSINESS", "ENTERPRISE"];

function planLabel(plan: string) {
    return plan.charAt(0) + plan.slice(1).toLowerCase();
}

export function PlanLimitDialog({
                                    open,
                                    onClose,
                                    limitType,
                                    currentPlan,
                                    requiredPlan,
                                }: PlanLimitDialogProps) {
    const { t } = useTranslation();
    if (!limitType) return null;
    const meta = LIMIT_ICONS[limitType] ?? LIMIT_ICONS.GROUP_LIMIT;
    const Icon = meta.icon;
    const title = t(`planLimit.${limitType}.title`);
    const description = t(`planLimit.${limitType}.desc`);

    const planSteps = PLAN_ORDER.slice(
        PLAN_ORDER.indexOf(currentPlan.toUpperCase()),
        PLAN_ORDER.indexOf(requiredPlan.toUpperCase()) + 1,
    );

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("planLimit.title")}</DialogTitle>
            </DialogHeader>
            <DialogBody>
                <div className="space-y-4">
                    <div className={cn("flex items-start gap-3 p-4 rounded-2xl", meta.bg)}>
                        <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", meta.bg, meta.color)}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-text-primary mb-0.5">{title}</p>
                            <p className="text-xs text-text-secondary">{description}</p>
                        </div>
                    </div>

                    <div>
                        <p className="text-xs text-text-tertiary mb-2">{t("planLimit.requiredPlan")}</p>
                        <div className="flex items-center gap-2">
                            {planSteps.map((plan, i) => (
                                <div key={plan} className="flex items-center gap-2">
                  <span className={cn(
                      "text-xs font-bold px-3 py-1.5 rounded-full",
                      plan === currentPlan.toUpperCase()
                          ? "bg-black/[0.05] dark:bg-white/[0.07] text-text-tertiary"
                          : "bg-primary-500 text-white",
                  )}>
                    {planLabel(plan)}
                  </span>
                                    {i < planSteps.length - 1 && (
                                        <ArrowRight className="w-3 h-3 text-text-tertiary shrink-0" />
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    <p className="text-xs text-text-tertiary">{t("planLimit.adminNote")}</p>
                </div>
            </DialogBody>
            <DialogFooter>
                <Button variant="ghost" onClick={onClose}>{t("planLimit.close")}</Button>
                <Link to={"/profile" as any} onClick={onClose}>
                    <Button>
                        <Crown className="w-4 h-4" />
                        {t("planLimit.viewSubscription")}
                    </Button>
                </Link>
            </DialogFooter>
        </Dialog>
    );
}