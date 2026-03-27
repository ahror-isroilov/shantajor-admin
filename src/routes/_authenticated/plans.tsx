import {createFileRoute} from "@tanstack/react-router";
import {Check, Crown, Zap, Building2, Sparkles} from "lucide-react";
import {useMySubscription} from "@/hooks";
import {useTranslation} from "react-i18next";
import {useHaptics} from "@/hooks/use-haptics";
import {cn} from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/plans" as any)({
    component: PlansPage,
});

type PlanKey = "FREE" | "PRO" | "BUSINESS" | "ENTERPRISE";

const PLANS: {
    key: PlanKey;
    name: string;
    price: string;
    periodKey: string;
    description: string;
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
    highlight: boolean;
    features: string[];
    limits: { groups: string; bots: string; rate: string };
}[] = [
    {
        key: "FREE",
        name: "Free",
        price: "0",
        periodKey: "plans.forever",
        description: "Get started with one group and the core Shantajor experience.",
        icon: Zap,
        iconBg: "bg-black/[0.04] dark:bg-white/[0.06]",
        iconColor: "text-text-secondary",
        highlight: false,
        limits: {groups: "1 group", bots: "No bots", rate: "30% response rate"},
        features: [
            "1 Telegram group",
            "Shantajor AI persona",
            "Basic mood management",
            "30% response rate cap",
        ],
    },
    {
        key: "PRO",
        name: "Pro",
        price: "29",
        periodKey: "plans.perMonth",
        description: "Expand to more groups and unlock owner directives.",
        icon: Crown,
        iconBg: "bg-primary-50 dark:bg-primary-500/15",
        iconColor: "text-primary-500",
        highlight: true,
        limits: {groups: "3 groups", bots: "No bots", rate: "No cap"},
        features: [
            "3 Telegram groups",
            "Owner directives",
            "Unlimited response rate",
            "Full analytics & insights",
            "Priority support",
        ],
    },
    {
        key: "BUSINESS",
        name: "Business",
        price: "79",
        periodKey: "plans.perMonth",
        description: "White-label bots and custom persona types for your brand.",
        icon: Building2,
        iconBg: "bg-info-light dark:bg-info/15",
        iconColor: "text-info",
        highlight: false,
        limits: {groups: "3 groups", bots: "1 bot", rate: "No cap"},
        features: [
            "Everything in Pro",
            "1 white-label bot",
            "Persona types",
            "Bot analytics",
            "Custom branding",
        ],
    },
    {
        key: "ENTERPRISE",
        name: "Enterprise",
        price: "199",
        periodKey: "plans.perMonth",
        description: "Full control with multiple bots and fully custom personas.",
        icon: Sparkles,
        iconBg: "bg-warning-light dark:bg-warning/15",
        iconColor: "text-warning",
        highlight: false,
        limits: {groups: "3 groups", bots: "3 bots", rate: "No cap"},
        features: [
            "Everything in Business",
            "3 white-label bots",
            "Custom persona",
            "Dedicated support",
            "Early access to features",
        ],
    },
];

function PlanCard({plan, current}: { plan: typeof PLANS[0]; current: boolean }) {
    const {t} = useTranslation();
    const {impact} = useHaptics();
    const Icon = plan.icon;
    const isCurrent = current;

    return (
        <div className={cn(
            "relative rounded-3xl border-2 overflow-hidden transition-all",
            plan.highlight
                ? "border-primary-400 shadow-lg shadow-primary-200/25 dark:shadow-primary-900/30"
                : "border-border-subtle",
        )}>
            {plan.highlight && (
                <div
                    className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-primary-400 via-primary-500 to-primary-400"/>
            )}
            {plan.highlight && (
                <div className="absolute top-3 right-3">
                    <span
                        className="text-[10px] font-bold text-white bg-primary-500 px-2 py-0.5 rounded-full">Popular</span>
                </div>
            )}

            <div className="p-5">
                {/* Header */}
                <div className="flex items-center gap-3 mb-4">
                    <div
                        className={cn("w-9 h-9 rounded-2xl flex items-center justify-center shrink-0", plan.iconBg, plan.iconColor)}>
                        <Icon className="w-4.5 h-4.5"/>
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-text-primary">{plan.name}</p>
                            {isCurrent && (
                                <span
                                    className="text-[10px] font-bold text-success bg-success-light dark:bg-success/15 px-2 py-0.5 rounded-full">Current</span>
                            )}
                        </div>
                        <p className="text-[11px] text-text-tertiary">{plan.description}</p>
                    </div>
                </div>

                {/* Price */}
                <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                        {plan.price === "0" ? (
                            <span className="text-2xl font-bold text-text-primary">Free</span>
                        ) : (
                            <>
                                <span className="text-xs text-text-tertiary mt-1">$</span>
                                <span className="text-2xl font-bold text-text-primary">{plan.price}</span>
                                <span className="text-xs text-text-tertiary">/{t(plan.periodKey)}</span>
                            </>
                        )}
                    </div>
                    <div className="flex gap-3 mt-2">
                        {Object.values(plan.limits).map((l) => (
                            <span key={l}
                                  className="text-[10px] font-medium text-text-tertiary bg-black/[0.03] dark:bg-white/[0.04] px-2 py-0.5 rounded-full">{l}</span>
                        ))}
                    </div>
                </div>

                {/* Features */}
                <div className="space-y-2 mb-5">
                    {plan.features.map((f) => (
                        <div key={f} className="flex items-center gap-2">
                            <Check
                                className={cn("w-3.5 h-3.5 shrink-0", plan.highlight ? "text-primary-500" : "text-success")}/>
                            <span className="text-xs text-text-secondary">{f}</span>
                        </div>
                    ))}
                </div>

                {/* CTA */}
                {isCurrent ? (
                    <div
                        className="w-full py-2.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] text-center text-sm font-semibold text-text-tertiary">
                        Current plan
                    </div>
                ) : plan.key === "FREE" ? (
                    <div
                        className="w-full py-2.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] text-center text-sm font-semibold text-text-tertiary">
                        Downgrade
                    </div>
                ) : (
                    <button
                        onClick={() => impact("medium")}
                        className={cn(
                            "w-full py-2.5 rounded-2xl text-sm font-bold transition-all active:scale-[0.98]",
                            plan.highlight
                                ? "bg-primary-500 text-white shadow-md shadow-primary-500/25 hover:bg-primary-600"
                                : "bg-black/[0.05] dark:bg-white/[0.08] text-text-primary hover:bg-black/[0.08] dark:hover:bg-white/[0.12]",
                        )}
                    >
                        {t("plans.upgradeBtn", {name: plan.name})}
                        <span className="text-[10px] font-medium opacity-60 ml-1.5">— {t("plans.comingSoon")}</span>
                    </button>
                )}
            </div>
        </div>
    );
}

function PlansPage() {
    const {t} = useTranslation();
    const {data: sub, isLoading} = useMySubscription();
    const currentPlan = (sub?.plan ?? "FREE") as PlanKey;

    return (
        <div className="animate-in">
            {/* Header */}
            <div className="mb-6">
                <h1 className="text-xl font-bold text-text-primary font-display">{t("plans.title")}</h1>
                <p className="text-sm text-text-secondary mt-0.5">{t("plans.subtitle")}</p>
            </div>

            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3, 4].map(i => (
                        <div key={i} className="h-48 rounded-3xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse"/>
                    ))}
                </div>
            ) : (
                <>
                    {/* Mobile: vertical stack */}
                    <div className="flex flex-col gap-4 lg:hidden">
                        {PLANS.map((plan) => (
                            <PlanCard key={plan.key} plan={plan} current={plan.key === currentPlan}/>
                        ))}
                    </div>

                    {/* Desktop: 2×2 grid */}
                    <div className="hidden lg:grid lg:grid-cols-2 lg:gap-5">
                        {PLANS.map((plan) => (
                            <PlanCard key={plan.key} plan={plan} current={plan.key === currentPlan}/>
                        ))}
                    </div>

                    <p className="text-center text-xs text-text-tertiary mt-8">
                        Payments and plan upgrades are coming soon. Contact support to upgrade manually.
                    </p>
                </>
            )}
        </div>
    );
}