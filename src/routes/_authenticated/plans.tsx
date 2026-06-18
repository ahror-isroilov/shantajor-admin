import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AltArrowDown, AltArrowLeft, Bolt, Buildings, CheckCircle, CrownStar, Stars } from "@solar-icons/react";
import { useMySubscription } from "@/hooks";
import { useTranslation } from "react-i18next";
import { useHaptics } from "@/hooks/use-haptics";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const Route = createFileRoute("/_authenticated/plans")({
    component: PlansPage,
});

type PlanKey = "FREE" | "PRO" | "BUSINESS" | "ENTERPRISE";

/** Tier order — drives the relational upgrade / downgrade CTA logic (§10.8). */
const PLAN_ORDER: Record<PlanKey, number> = { FREE: 0, PRO: 1, BUSINESS: 2, ENTERPRISE: 3 };

const PLAN_CONFIGS: {
    key: PlanKey;
    price: string;
    periodKey: string;
    featuresKey: string;
    icon: React.ElementType;
    popular: boolean;
}[] = [
    { key: "FREE",       price: "0",         periodKey: "plans.forever",  featuresKey: "plans.features.free",       icon: Bolt,      popular: false },
    { key: "PRO",        price: "359 000",   periodKey: "plans.perMonth", featuresKey: "plans.features.pro",        icon: CrownStar, popular: true  },
    { key: "BUSINESS",   price: "979 000",   periodKey: "plans.perMonth", featuresKey: "plans.features.business",   icon: Buildings, popular: false },
    { key: "ENTERPRISE", price: "2 490 000", periodKey: "plans.perMonth", featuresKey: "plans.features.enterprise", icon: Stars,     popular: false },
];

function planLimitChips(plan: PlanKey, t: (k: string, o?: any) => string): string[] {
    const groups = t("plans.limits.groups", { n: plan === "FREE" ? 1 : 3 });
    const bots = plan === "FREE" || plan === "PRO"
        ? t("plans.limits.bots")
        : t("plans.limits.bots_n", { n: plan === "BUSINESS" ? 1 : 3 });
    const rate = plan === "FREE" ? t("plans.limits.rateCap", { n: 30 }) : t("plans.limits.rateNone");
    return [groups, bots, rate];
}

function PlanCard({ plan, currentPlan }: { plan: typeof PLAN_CONFIGS[0]; currentPlan: PlanKey }) {
    const { t } = useTranslation();
    const { impact } = useHaptics();
    const [expanded, setExpanded] = useState(false);
    const Icon = plan.icon;

    const isCurrent = plan.key === currentPlan;
    const relation = PLAN_ORDER[plan.key] - PLAN_ORDER[currentPlan]; // >0 higher, <0 lower
    const planName = plan.key.charAt(0) + plan.key.slice(1).toLowerCase();
    const features = t(plan.featuresKey, { returnObjects: true }) as string[];
    const chips = planLimitChips(plan.key, t);

    // Tier icon chips are neutral (FREE) or accent-tinted — never random semantic color (§2).
    const iconClass = plan.key === "FREE"
        ? "bg-black/[0.05] dark:bg-white/[0.08] text-zk-secondary"
        : "bg-zk-accent-tint text-zk-accent";

    return (
        <div className={cn(
            "relative rounded-zk-lg border overflow-hidden transition-all bg-zk-surface",
            isCurrent ? "border-2 border-zk-accent" : "border-zk-border",
        )}>
            {/* Popular badge — standard badge pattern (§5). Suppressed once it's current. */}
            {plan.popular && !isCurrent && (
                <div className="absolute top-3 right-3">
                    <Badge variant="primary">{t("plans.popular")}</Badge>
                </div>
            )}

            <div className="p-5">
                {/* Header: name + current marker */}
                <div className="flex items-center gap-3 mb-4">
                    <div className={cn("w-10 h-10 rounded-zk-md flex items-center justify-center shrink-0", iconClass)}>
                        <Icon size={18} weight="BoldDuotone" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-zk-h2 text-zk">{planName}</p>
                            {isCurrent && <Badge variant="primary" dot>{t("plans.currentPlan")}</Badge>}
                        </div>
                    </div>
                </div>

                {/* Price — Uzbek number format (e.g. "359 000 so'm/oyiga") */}
                <div className="mb-4">
                    <div className="flex items-baseline gap-1">
                        {plan.price === "0" ? (
                            <span className="text-zk-title text-zk zk-tnum">{t("plans.forever")}</span>
                        ) : (
                            <>
                                <span className="text-zk-title text-zk zk-tnum">{plan.price}</span>
                                <span className="text-zk-caption text-zk-tertiary">{t("plans.currency")}/{t(plan.periodKey)}</span>
                            </>
                        )}
                    </div>
                    {/* Above-fold: top 2–3 differentiators only */}
                    <div className="flex flex-wrap gap-2 mt-3">
                        {chips.map((c) => (
                            <span key={c}
                                  className="text-zk-caption text-zk-secondary bg-black/[0.03] dark:bg-white/[0.05] px-2.5 py-1 rounded-full">
                                {c}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Collapsible full feature list (§10.8 — density) */}
                <button
                    type="button"
                    onClick={() => { impact("soft"); setExpanded((v) => !v); }}
                    className="flex items-center gap-1.5 text-zk-caption font-semibold text-zk-accent mb-4 zk-focus-ring rounded-full"
                >
                    {expanded ? t("plans.hideDetails") : t("plans.viewDetails")}
                    <AltArrowDown size={14} className={cn("transition-transform", expanded && "rotate-180")} />
                </button>
                {expanded && (
                    <div className="space-y-2 mb-5 animate-in">
                        {Array.isArray(features) && features.map((f) => (
                            <div key={f} className="flex items-center gap-2">
                                <CheckCircle size={14} className="text-zk-accent shrink-0" />
                                <span className="text-zk-caption text-zk-secondary">{f}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Exactly one CTA, chosen by relationship to the current plan (§10.8) */}
                <PlanCTA isCurrent={isCurrent} relation={relation} planKey={plan.key} planName={planName} />
            </div>
        </div>
    );
}

function PlanCTA({ isCurrent, relation, planKey, planName }: {
    isCurrent: boolean; relation: number; planKey: PlanKey; planName: string;
}) {
    const { t } = useTranslation();
    const { impact } = useHaptics();

    // Current plan → manage (neutral/secondary), never an upgrade/downgrade button.
    if (isCurrent) {
        return (
            <Button variant="secondary" className="w-full" onClick={() => impact("light")}>
                {t("plans.manage")}
            </Button>
        );
    }

    // Lower plan → downgrade (ghost). You can't downgrade *to* Free — disable with reason.
    if (relation < 0) {
        if (planKey === "FREE") {
            return (
                <div>
                    <Button variant="ghost" className="w-full" disabled>
                        {t("plans.downgrade")}
                    </Button>
                    <p className="text-zk-caption text-zk-tertiary mt-2 text-center">{t("plans.freeNoDowngrade")}</p>
                </div>
            );
        }
        return (
            <Button variant="ghost" className="w-full" onClick={() => impact("medium")}>
                {t("plans.downgrade")}
            </Button>
        );
    }

    // Higher plan → upgrade (primary accent).
    return (
        <Button variant="primary" className="w-full" onClick={() => impact("medium")}>
            {t("plans.upgradeBtn", { name: planName })}
        </Button>
    );
}

function PlanCardSkeleton() {
    return <div className="h-56 rounded-zk-lg border border-zk-border bg-zk-surface animate-pulse" />;
}

function PlansPage() {
    const { t } = useTranslation();
    const { data: sub, isLoading } = useMySubscription();
    const currentPlan = (sub?.plan ?? "FREE") as PlanKey;
    const { impact } = useHaptics();
    const navigate = useNavigate();

    const handleBack = () => {
        impact("light");
        sessionStorage.setItem("nav_dir", "back");
        navigate({ to: "/account" as any });
    };

    return (
        <div className="animate-slide-in-right pb-24 lg:pb-8">
            {/* Mobile header — back is Telegram's native BackButton (§10.3), no custom chevron */}
            <div className="lg:hidden mb-6">
                <h1 className="text-zk-title text-zk font-display leading-tight">{t("plans.title")}</h1>
                <p className="text-zk-caption text-zk-secondary mt-1">{t("plans.subtitle")}</p>
            </div>

            {/* Desktop header — keeps a back link (no Telegram BackButton on web) */}
            <div className="hidden lg:block mb-6">
                <Button variant="ghost" size="sm" onClick={handleBack}>
                    <AltArrowLeft size={16} />
                    {t("account.title")}
                </Button>
                <h1 className="text-zk-title text-zk font-display leading-tight mt-3">{t("plans.title")}</h1>
                <p className="text-zk-caption text-zk-secondary mt-1">{t("plans.subtitle")}</p>
            </div>

            {isLoading ? (
                <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-5">
                    {[1, 2, 3, 4].map(i => <PlanCardSkeleton key={i} />)}
                </div>
            ) : (
                <>
                    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-5">
                        {PLAN_CONFIGS.map((plan) => (
                            <PlanCard key={plan.key} plan={plan} currentPlan={currentPlan} />
                        ))}
                    </div>

                    <p className="text-center text-zk-caption text-zk-tertiary mt-8">
                        {t("plans.contactNote")}
                    </p>
                </>
            )}
        </div>
    );
}
