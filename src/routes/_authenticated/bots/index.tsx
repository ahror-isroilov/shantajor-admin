import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Bot } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import { PageSizeSelect } from "@/components/ui/page-size-select";
import {
  Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import { BotCard } from "@/components/bots";
import { useBots, usePermanentDeleteBot, type BotListParams } from "@/hooks";
import { cn } from "@/lib/utils";
import type { RegisteredBot } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/")(({
  component: BotsPage,
}));

function BotsPage() {
  const [params, setParams] = useState<BotListParams>({
    page: 0,
    size: 10,
    includeInactive: false,
  });
  const [confirmDelete, setConfirmDelete] = useState<RegisteredBot | null>(null);

  const { data, isLoading } = useBots(params);
  const permanentDelete = usePermanentDeleteBot();

  const bots = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;

  const activeBots = bots.filter((b) => b.active);
  const inactiveBots = bots.filter((b) => !b.active);

  const handlePermanentDelete = () => {
    if (!confirmDelete) return;
    permanentDelete.mutate(confirmDelete.id, {
      onSuccess: () => setConfirmDelete(null),
    });
  };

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

        {/* Show inactive toggle */}
        <div className="flex items-center gap-2 mb-5">
          <button
              onClick={() =>
                  setParams((p) => ({ ...p, includeInactive: !p.includeInactive, page: 0 }))
              }
              className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all duration-200",
                  params.includeInactive
                      ? "bg-black/[0.06] border-black/[0.1] text-text-primary"
                      : "bg-transparent border-border-subtle text-text-tertiary hover:text-text-secondary hover:border-black/[0.1]",
              )}
          >
          <span className={cn(
              "w-1.5 h-1.5 rounded-full transition-colors",
              params.includeInactive ? "bg-text-secondary" : "bg-text-tertiary",
          )} />
            Show deactivated
          </button>
        </div>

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
                  onClick: () => { window.location.href = "/bots/new"; },
                }}
            />
        )}

        {!isLoading && bots.length > 0 && (
            <>
              {/* Active bots */}
              {activeBots.length > 0 && (
                  <div className="space-y-3">
                    {activeBots.map((bot, i) => (
                        <div key={bot.id} className={`animate-in stagger-${Math.min(i + 1, 6)}`}>
                          <BotCard bot={bot} />
                        </div>
                    ))}
                  </div>
              )}

              {/* Deactivated section */}
              {inactiveBots.length > 0 && (
                  <div className="mt-6">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="flex-1 h-px bg-border-subtle" />
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-text-tertiary px-2">
                  Deactivated
                </span>
                      <div className="flex-1 h-px bg-border-subtle" />
                    </div>
                    <div className="space-y-3">
                      {inactiveBots.map((bot) => (
                          <div key={bot.id}>
                            <BotCard
                                bot={bot}
                                onPermanentDeleteConfirm={setConfirmDelete}
                            />
                          </div>
                      ))}
                    </div>
                  </div>
              )}

              <Pagination
                  page={params.page ?? 0}
                  totalPages={totalPages}
                  onPageChange={(page) => setParams((p) => ({ ...p, page }))}
              />
            </>
        )}

        {/* Permanent delete confirmation */}
        <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)}>
          <DialogHeader onClose={() => setConfirmDelete(null)}>
            <DialogTitle>Delete permanently</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <p className="text-sm text-text-secondary">
              This will permanently remove{" "}
              <span className="font-semibold text-text-primary">
              @{confirmDelete?.botUsername}
            </span>{" "}
              and all its data. This cannot be undone.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button
                variant="danger"
                loading={permanentDelete.isPending}
                onClick={handlePermanentDelete}
            >
              Delete permanently
            </Button>
          </DialogFooter>
        </Dialog>
      </div>
  );
}