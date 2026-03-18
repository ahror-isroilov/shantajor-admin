import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Bot } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { PageSizeSelect } from "@/components/ui/page-size-select";
import { BotCard } from "@/components/bots";
import { useBots, type BotListParams } from "@/hooks";

export const Route = createFileRoute("/_authenticated/bots/")({
  component: BotsPage,
});

function BotsPage() {
  const [params, setParams] = useState<BotListParams>({ page: 0, size: 10 });
  const { data, isLoading } = useBots(params);

  const bots = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;

  return (
    <div className="animate-in">
      <PageHeader
        title="Bots"
        description={
          totalElements > 0
            ? `${totalElements} bot${totalElements !== 1 ? "s" : ""} registered`
            : "White-label bot management"
        }
        action={
          <div className="flex items-center gap-3">
            <PageSizeSelect
              value={params.size ?? 10}
              onChange={(size) => setParams((p) => ({ ...p, size, page: 0 }))}
            />
            <Link to="/bots/new">
              <Button size="sm">
                <Plus className="w-4 h-4" />
                Register Bot
              </Button>
            </Link>
          </div>
        }
      />

      {isLoading && (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {!isLoading && bots.length === 0 && (
        <EmptyState
          icon={<Bot className="w-6 h-6" />}
          title="No bots registered"
          description="Register your first white-label bot to start managing Telegram groups"
          action={{
            label: "Register Bot",
            onClick: () => {
              window.location.href = "/bots/new";
            },
          }}
        />
      )}

      {!isLoading && bots.length > 0 && (
        <>
          <div className="space-y-3">
            {bots.map((bot, i) => (
              <div
                key={bot.id}
                className={`animate-in stagger-${Math.min(i + 1, 6)}`}
              >
                <BotCard bot={bot} />
              </div>
            ))}
          </div>

          <Pagination
            page={params.page ?? 0}
            totalPages={totalPages}
            onPageChange={(page) => setParams((p) => ({ ...p, page }))}
          />
        </>
      )}
    </div>
  );
}
