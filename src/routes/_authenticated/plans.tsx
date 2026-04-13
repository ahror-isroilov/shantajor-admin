import {createFileRoute, useNavigate} from "@tanstack/react-router";
import {useState} from "react";
import {Check, Crown, Zap, Building2, Sparkles, ArrowLeft} from "lucide-react";
import {useMySubscription} from "@/hooks";
import {useTranslation} from "react-i18next";
import {useHaptics} from "@/hooks/use-haptics";
import {cn} from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/plans" as any)({
    component: PlansPage,
});

type PlanKey = "FREE" | "PRO" | "BUSINESS" | "ENTERPRISE";

const PLAN_CONFIGS: {
    key: PlanKey;
    price: string;
    periodKey: string;
    featuresKey: string;
    icon: React.ElementType;
    iconBg: string;
    iconColor: string;
    highlight: boolean;
    limitsKeys: { groups: string; bots: string; rate: string };
}[] = [
    {
        key: "FREE",
        price: "0",
        periodKey: "plans.forever",
        featuresKey: "plans.features.free",
        icon: Zap,
        iconBg: "bg-black/[0.04] dark:bg-white/[0.06]",
        iconColor: "text-text-secondary",
        highlight: false,
        limitsKeys: { groups: "plans.limits.groups", bots: "plans.limits.bots", rate: "plans.limits.rateCap" },
    },
    {
        key: "PRO",
        price: "29",
        periodKey: "plans.perMonth",
        featuresKey: "plans.features.pro",
        icon: Crown,
        iconBg: "bg-primary-50 dark:bg-primary-500/15",
        iconColor: "text-primary-500",
        highlight: true,
        limitsKeys: { groups: "plans.limits.groups", bots: "plans.limits.bots", rate: "plans.limits.rateNone" },
    },
    {
        key: "BUSINESS",
        price: "79",
        periodKey: "plans.perMonth",
        featuresKey: "plans.features.business",
        icon: Building2,
        iconBg: "bg-info-light dark:bg-info/15",
        iconColor: "text-info",
        highlight: false,
        limitsKeys: { groups: "plans.limits.groups", bots: "plans.limits.bots_n", rate: "plans.limits.rateNone" },
    },
    {
        key: "ENTERPRISE",
        price: "199",
        periodKey: "plans.perMonth",
        featuresKey: "plans.features.enterprise",
        icon: Sparkles,
        iconBg: "bg-warning-light dark:bg-warning/15",
        iconColor: "text-warning",
        highlight: false,
        limitsKeys: { groups: "plans.limits.groups", bots: "plans.limits.bots_n", rate: "plans.limits.rateNone" },
    },
];

function PlanCard({plan, current}: { plan: typeof PLAN_CONFIGS[0]; current: boolean }) {
    const {t} = useTranslation();
    const {impact} = useHaptics();
    const Icon = plan.icon;
    const isCurrent = current;
    `plans.name_${plan.key.toLowerCase()}` as const;
    const planName = plan.key.charAt(0) + plan.key.slice(1).toLowerCase();
    const features = t(plan.featuresKey, { returnObjects: true }) as string[];

    const limitsGroups = t(plan.limitsKeys.groups, { n: plan.key === "FREE" ? 1 : 3 });
    const limitsBots = plan.key === "FREE" || plan.key === "PRO"
        ? t("plans.limits.bots")
        : t(plan.limitsKeys.bots, { n: plan.key === "BUSINESS" ? 1 : 3 });
    const limitsRate = plan.key === "FREE"
        ? t("plans.limits.rateCap", { n: 30 })
        : t("plans.limits.rateNone");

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
                        className="text-[10px] font-bold text-white bg-primary-500 px-2 py-0.5 rounded-full">{t("plans.popular")}</span>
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
                            <p className="text-sm font-bold text-text-primary">{planName}</p>
                            {isCurrent && (
                                <span
                                    className="text-[10px] font-bold text-success bg-success-light dark:bg-success/15 px-2 py-0.5 rounded-full">{t("plans.currentPlan")}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* Price */}
                <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                        {plan.price === "0" ? (
                            <span className="text-2xl font-bold text-text-primary">{t("plans.forever")}</span>
                        ) : (
                            <>
                                <span className="text-xs text-text-tertiary mt-1">$</span>
                                <span className="text-2xl font-bold text-text-primary">{plan.price}</span>
                                <span className="text-xs text-text-tertiary">/{t(plan.periodKey)}</span>
                            </>
                        )}
                    </div>
                    <div className="flex gap-3 mt-2">
                        {[limitsGroups, limitsBots, limitsRate].map((l) => (
                            <span key={l}
                                  className="text-[10px] font-medium text-text-tertiary bg-black/[0.03] dark:bg-white/[0.04] px-2 py-0.5 rounded-full">{l}</span>
                        ))}
                    </div>
                </div>

                {/* Features */}
                <div className="space-y-2 mb-5">
                    {Array.isArray(features) && features.map((f) => (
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
                        {t("plans.currentPlan")}
                    </div>
                ) : plan.key === "FREE" ? (
                    <div
                        className="w-full py-2.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] text-center text-sm font-semibold text-text-tertiary">
                        {t("plans.downgrade")}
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
                        {t("plans.upgradeBtn", {name: planName})}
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
    const { impact } = useHaptics();
    const navigate = useNavigate();

    const [exiting, setExiting] = useState(false);

    const handleBack = () => {
        impact("light");
        setExiting(true);
        setTimeout(() => navigate({ to: "/profile" as any }), 180);
    };

    return (
        <div className={exiting ? "animate-slide-out-right" : "animate-slide-in-right"}>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <button onClick={handleBack}
                        className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0"
                >
                    <ArrowLeft className="w-4 h-4" />
                </button>
                <div>
                    <h1 className="text-xl font-bold text-text-primary font-display">{t("plans.title")}</h1>
                    <p className="text-sm text-text-secondary mt-0.5">{t("plans.subtitle")}</p>
                </div>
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
                        {PLAN_CONFIGS.map((plan) => (
                            <PlanCard key={plan.key} plan={plan} current={plan.key === currentPlan}/>
                        ))}
                    </div>

                    {/* Desktop: 2×2 grid */}
                    <div className="hidden lg:grid lg:grid-cols-2 lg:gap-5">
                        {PLAN_CONFIGS.map((plan) => (
                            <PlanCard key={plan.key} plan={plan} current={plan.key === currentPlan}/>
                        ))}
                    </div>

                    <p className="text-center text-xs text-text-tertiary mt-8">
                        {t("plans.contactNote")}
                    </p>
                </>
            )}
        </div>
    );
}