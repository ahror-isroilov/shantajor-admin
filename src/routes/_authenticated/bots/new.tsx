import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AltArrowLeft } from "@solar-icons/react";
import { Link } from "@tanstack/react-router";
import { PlanLimitDialog } from "@/components/ui/plan-limit-dialog";
import { RegisterBotForm } from "@/components/bots";
import { useRegisterBot, usePlanLimit } from "@/hooks";
import { PlanLimitError } from "@/lib/api-client";
import type { RegisterBot } from "@/lib/types";
import { useTranslation } from "react-i18next";

export const Route = createFileRoute("/_authenticated/bots/new")({
    component: NewBotPage,
});

function NewBotPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const registerBot = useRegisterBot();
    const { limitError, handleError, clear } = usePlanLimit();

    const handleSubmit = async (data: RegisterBot) => {
        try {
            const result = await registerBot.mutateAsync(data);
            await navigate({ to: "/bots/$botId", params: { botId: String(result.id) } });
        } catch (e) {
            if (!handleError(e)) throw e;
        }
    };

    const handleManagedSuccess = async (botId: number) => {
        await navigate({ to: "/bots/$botId", params: { botId: String(botId) } });
    };

    return (
        <div className="animate-in">
            <div className="flex items-center gap-3 mb-6">
                <Link to="/bots">
                    <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary hover:text-text-primary active:scale-90 transition-all shrink-0">
                        <AltArrowLeft size={16} />
                    </button>
                </Link>
                <div>
                    <h1 className="text-xl font-bold text-text-primary font-display">{t("bots_new.title")}</h1>
                    <p className="text-sm text-text-secondary mt-0.5">{t("bots_new.description")}</p>
                </div>
            </div>

            <RegisterBotForm
                onSubmit={handleSubmit}
                loading={registerBot.isPending}
                error={registerBot.error instanceof PlanLimitError ? null : registerBot.error}
                onManagedSuccess={handleManagedSuccess}
            />

            <PlanLimitDialog
                open={!!limitError}
                onClose={clear}
                limitType={limitError?.limitType as any ?? null}
                currentPlan={limitError?.currentPlan ?? "FREE"}
                requiredPlan={limitError?.requiredPlan ?? "PRO"}
            />
        </div>
    );
}