import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Bot, Trash2, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard, Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  BotGroupCard,
  AddGroupDialog,
  OnboardingStatusBadge,
  PersonaDisplay,
  PersonaPicker,
} from "@/components/bots";
import { useBotDetail, useUpdateBot, useDeleteBot, useVerifyBot } from "@/hooks";
import { UpdateBotSchema } from "@/lib/schemas";
import type { UpdateBot, VerifyBotResponse } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/$botId")({
  component: BotDetailPage,
});

function BotDetailPage() {
  const { botId: botIdStr } = Route.useParams();
  const botId = Number(botIdStr);
  const navigate = useNavigate();

  const { data: bot, isLoading } = useBotDetail(botId);
  const updateBot = useUpdateBot(botId);
  const deleteBot = useDeleteBot();
  const verifyBot = useVerifyBot(botId);

  const [addGroupOpen, setAddGroupOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState(false);

  const {
    control,
    handleSubmit: handlePersonaSubmit,
    reset: resetPersona,
    formState: { errors },
  } = useForm<UpdateBot>({ resolver: zodResolver(UpdateBotSchema) });

  const handleSavePersona = (data: UpdateBot) => {
    updateBot.mutate(data, { onSuccess: () => setEditingPersona(false) });
  };

  const handleDeleteBot = () => {
    deleteBot.mutate(botId, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate({ to: "/bots" });
      },
    });
  };

  const handleVerify = async (): Promise<VerifyBotResponse> => {
    return verifyBot.mutateAsync();
  };

  if (isLoading) {
    return (
        <div className="space-y-4 animate-in">
          <Skeleton className="h-8 w-48" />
          <SkeletonCard />
          <SkeletonCard />
        </div>
    );
  }

  if (!bot) {
    return (
        <EmptyState
            icon={<Bot className="w-6 h-6" />}
            title="Bot not found"
            description="This bot doesn't exist or you don't have access"
            action={{ label: "Back to bots", onClick: () => navigate({ to: "/bots" }) }}
        />
    );
  }

  const needsAttention =
      bot.onboardingStatus === "warning" || bot.onboardingStatus === "blocked";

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
            title={`@${bot.botUsername}`}
            description={bot.botName}
            action={
              <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                <Trash2 className="w-4 h-4" />
                Deactivate
              </Button>
            }
        />

        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <Badge variant={bot.active ? "success" : "neutral"} dot>
            {bot.active ? "Active" : "Inactive"}
          </Badge>
          {bot.groupId != null && (
              <OnboardingStatusBadge status={bot.onboardingStatus} />
          )}
        </div>

        {bot.groupId != null && needsAttention && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-warning-light border border-yellow-200 mb-6 animate-in stagger-1">
              <div>
                <div className="text-sm font-medium text-yellow-800">Group needs attention</div>
                <div className="text-xs text-yellow-700 mt-0.5">
                  Click "Re-check" below to diagnose and fix the issue
                </div>
              </div>
            </div>
        )}

        {/* Persona section */}
        <Card className="mb-6 animate-in stagger-2">
          <div className="flex items-center justify-between mb-4">
            <CardTitle>Persona</CardTitle>
            {!editingPersona && (
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      resetPersona({ personaTemplate: bot.personaTemplate });
                      setEditingPersona(true);
                    }}
                >
                  Change
                </Button>
            )}
          </div>

          {editingPersona ? (
              <form onSubmit={handlePersonaSubmit(handleSavePersona)} className="space-y-4">
                <Controller
                    name="personaTemplate"
                    control={control}
                    defaultValue={bot.personaTemplate}
                    render={({ field }) => (
                        <PersonaPicker
                            value={field.value}
                            onChange={field.onChange}
                            error={errors.personaTemplate?.message}
                        />
                    )}
                />
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="ghost" size="sm" onClick={() => setEditingPersona(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm" loading={updateBot.isPending}>
                    Save
                  </Button>
                </div>
              </form>
          ) : (
              <PersonaDisplay persona={bot.personaTemplate} />
          )}
        </Card>

        {/* Group section */}
        <div className="animate-in stagger-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-text-primary">Assigned Group</h2>
            {bot.groupId == null && (
                <Button size="sm" onClick={() => setAddGroupOpen(true)}>
                  <PlusCircle className="w-4 h-4" />
                  Add to Group
                </Button>
            )}
          </div>

          {bot.groupId == null ? (
              <Card>
                <EmptyState
                    icon={<Bot className="w-6 h-6" />}
                    title="No group assigned"
                    description="Add the bot to a Telegram group to get started"
                    action={{ label: "Add to Group", onClick: () => setAddGroupOpen(true) }}
                />
              </Card>
          ) : (
              <BotGroupCard bot={bot} onVerify={handleVerify} verifying={verifyBot.isPending} />
          )}
        </div>

        <AddGroupDialog
            open={addGroupOpen}
            onClose={() => setAddGroupOpen(false)}
            botId={botId}
            botUsername={bot.botUsername}
        />

        <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
          <DialogHeader onClose={() => setDeleteOpen(false)}>
            <DialogTitle>Deactivate Bot</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <p className="text-sm text-text-secondary">
              Are you sure you want to deactivate{" "}
              <span className="font-semibold text-text-primary">@{bot.botUsername}</span>? The bot
              will stop processing messages in its assigned group.
            </p>
          </DialogBody>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteBot} loading={deleteBot.isPending}>
              Deactivate
            </Button>
          </DialogFooter>
        </Dialog>
      </div>
  );
}