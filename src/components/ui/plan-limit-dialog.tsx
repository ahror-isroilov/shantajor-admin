import { Link } from "@tanstack/react-router";
import { Crown, ArrowRight, Users2, Bot, Scroll, Palette, Wand2 } from "lucide-react";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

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

const LIMIT_META: Record<LimitType, {
    icon: React.ElementType;
    title: string;
    description: string;
    color: string;
    bg: string;
}> = {
    GROUP_LIMIT: {
        icon: Users2,
        title: "Group limit reached",
        description: "Your current plan allows a limited number of groups. Upgrade to add more groups and scale your reach.",
        color: "text-primary-500",
        bg: "bg-primary-50 dark:bg-primary-500/15",
    },
    BOT_LIMIT: {
        icon: Bot,
        title: "Bot limit reached",
        description: "Your current plan doesn't include additional bots. Upgrade to register and manage more bots.",
        color: "text-info",
        bg: "bg-info-light dark:bg-info/15",
    },
    DIRECTIVES: {
        icon: Scroll,
        title: "Directives unavailable",
        description: "Owner directives are not available on your current plan. Upgrade to control your bot's behavior in real time.",
        color: "text-warning",
        bg: "bg-warning-light dark:bg-warning/15",
    },
    PERSONA_TYPES: {
        icon: Palette,
        title: "Persona types locked",
        description: "Additional persona types are available on higher plans. Upgrade to customize your bot's personality.",
        color: "text-success",
        bg: "bg-success-light dark:bg-success/15",
    },
    CUSTOM_PERSONA: {
        icon: Wand2,
        title: "Custom persona locked",
        description: "Custom personas are an Enterprise feature. Upgrade to build a fully custom bot identity.",
        color: "text-primary-500",
        bg: "bg-primary-50 dark:bg-primary-500/15",
    },
    BOT_ANALYTICS: {
        icon: Crown,
        title: "Analytics locked",
        description: "Bot analytics are not available on your current plan. Upgrade to see how your bot is performing.",
        color: "text-warning",
        bg: "bg-warning-light dark:bg-warning/15",
    },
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
    if (!limitType) return null;
    const meta = LIMIT_META[limitType] ?? LIMIT_META.GROUP_LIMIT;
    const Icon = meta.icon;

    const planSteps = PLAN_ORDER.slice(
        PLAN_ORDER.indexOf(currentPlan.toUpperCase()),
        PLAN_ORDER.indexOf(requiredPlan.toUpperCase()) + 1,
    );

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>Plan upgrade required</DialogTitle>
            </DialogHeader>
            <DialogBody>
                <div className="space-y-4">
                    <div className={cn("flex items-start gap-3 p-4 rounded-2xl", meta.bg)}>
                        <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0", meta.bg, meta.color)}>
                            <Icon className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="text-sm font-semibold text-text-primary mb-0.5">{meta.title}</p>
                            <p className="text-xs text-text-secondary">{meta.description}</p>
                        </div>
                    </div>

                    <div>
                        <p className="text-xs text-text-tertiary mb-2">Required plan</p>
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

                    <p className="text-xs text-text-tertiary">
                        Subscription management is handled by your account administrator.
                        Contact support to upgrade your plan.
                    </p>
                </div>
            </DialogBody>
            <DialogFooter>
                <Button variant="ghost" onClick={onClose}>Close</Button>
                <Link to={"/profile" as any} onClick={onClose}>
                    <Button>
                        <Crown className="w-4 h-4" />
                        View subscription
                    </Button>
                </Link>
            </DialogFooter>
        </Dialog>
    );
}