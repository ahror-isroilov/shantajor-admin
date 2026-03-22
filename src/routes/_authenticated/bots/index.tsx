import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Bot } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import {
  Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import { BotCard } from "@/components/bots";
import { useBots, usePermanentDeleteBot } from "@/hooks";
import type { RegisteredBot } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/")({
  component: BotsPage,
});

function BotsPage() {
  const [confirmDelete, setConfirmDelete] = useState<RegisteredBot | null>(null);

  const { data, isLoading } = useBots({ page: 0, size: 50, includeInactive: true });
  const permanentDelete = usePermanentDeleteBot();

  const bots = data?.content ?? [];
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
              bots.length > 0
                  ? `${bots.length} bot${bots.length !== 1 ? "s" : ""} registered`
                  : "White-label bot management"
            }
            action={
              <Link to="/bots/new">
                <Button size="sm">
                  <Plus className="w-4 h-4" />
                  Register Bot
                </Button>
              </Link>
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
                      <div className="flex-1 h-px bg-border-subtle dark:bg-white/[0.08]" />
                      <span className="text-[11px] font-semibold uppercase tracking-widest text-text-tertiary px-2">
                  Deactivated
                </span>
                      <div className="flex-1 h-px bg-border-subtle dark:bg-white/[0.08]" />
                    </div>
                    <div className="space-y-3">
                      {inactiveBots.map((bot) => (
                          <div key={bot.id}>
                            <BotCard bot={bot} onPermanentDeleteConfirm={setConfirmDelete} />
                          </div>
                      ))}
                    </div>
                  </div>
              )}
            </>
        )}

        {/* Permanent delete confirmation */}
        <Dialog open={!!confirmDelete} onClose={() => setConfirmDelete(null)} panelClassName="animate-pop">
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
            <Button variant="ghost" onClick={() => setConfirmDelete(null)}>Cancel</Button>
            <Button variant="danger" loading={permanentDelete.isPending} onClick={handlePermanentDelete}>
              Delete permanently
            </Button>
          </DialogFooter>
        </Dialog>
      </div>
  );
}