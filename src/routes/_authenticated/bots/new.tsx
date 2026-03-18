import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { RegisterBotForm } from "@/components/bots";
import { useRegisterBot } from "@/hooks";
import type { RegisterBot } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/new")({
  component: NewBotPage,
});

function NewBotPage() {
  const navigate = useNavigate();
  const registerBot = useRegisterBot();

  const handleSubmit = async (data: RegisterBot) => {
    const result = await registerBot.mutateAsync(data);
    navigate({ to: "/bots/$botId", params: { botId: String(result.id) } });
  };

  return (
    <div className="animate-in">
      <div className="mb-4">
        <Link to="/bots">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back to bots
          </Button>
        </Link>
      </div>

      <PageHeader
        title="Register Bot"
        description="Add a new white-label bot from @BotFather"
      />

      <RegisterBotForm
        onSubmit={handleSubmit}
        loading={registerBot.isPending}
        error={registerBot.error}
      />
    </div>
  );
}
