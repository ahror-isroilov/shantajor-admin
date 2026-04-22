import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AltArrowLeft } from "@solar-icons/react";
import { Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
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
            navigate({ to: "/bots/$botId", params: { botId: String(result.id) } });
        } catch (e) {
            if (!handleError(e)) throw e;
        }
    };

    return (
        <div className="animate-in">
            <div className="mb-4">
                <Link to="/bots">
                    <Button variant="ghost" size="sm">
                        <AltArrowLeft size={16} />
                        {t("bots_new.backToBots")}
                    </Button>
                </Link>
            </div>

            <PageHeader
                title={t("bots_new.title")}
                description={t("bots_new.description")}
            />

            <RegisterBotForm
                onSubmit={handleSubmit}
                loading={registerBot.isPending}
                error={registerBot.error instanceof PlanLimitError ? null : registerBot.error}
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