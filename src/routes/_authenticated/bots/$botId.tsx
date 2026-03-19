import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  Plus,
  AlertTriangle,
  Bot,
  Trash2,
  Save,
  Power,
  PowerOff,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard, Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { BotGroupCard, AddGroupDialog } from "@/components/bots";
import {
  useBotDetail,
  useUpdateBot,
  useDeleteBot,
  useToggleBotStatus,
  useAddBotGroup,
  useRemoveBotGroup,
  useVerifyBotGroup,
} from "@/hooks";
import type { UpdateBot, VerifyGroupResponse } from "@/lib/types";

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
  const toggleStatus = useToggleBotStatus(botId);
  const addGroup = useAddBotGroup(botId);
  const removeGroup = useRemoveBotGroup(botId);
  const verifyGroup = useVerifyBotGroup(botId);

  const [addGroupOpen, setAddGroupOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [editingPersonality, setEditingPersonality] = useState(false);

  const {
    register,
    handleSubmit: handlePersonalitySubmit,
    reset: resetPersonality,
  } = useForm<UpdateBot>();

  const unhealthyCount =
    bot?.groups.filter(
      (g) =>
        g.onboardingStatus === "warning" || g.onboardingStatus === "blocked",
    ).length ?? 0;

  const handleSavePersonality = (data: UpdateBot) => {
    updateBot.mutate(data, {
      onSuccess: () => {
        setEditingPersonality(false);
        toast.success("Personality updated");
      },
    });
  };

  const handleDeleteBot = () => {
    deleteBot.mutate(botId, {
      onSuccess: () => {
        setDeleteOpen(false);
        navigate({ to: "/bots" });
      },
    });
  };

  const handleVerify = async (
    groupId: number,
  ): Promise<VerifyGroupResponse> => {
    return verifyGroup.mutateAsync(groupId);
  };

  const handleRemoveGroup = (groupId: number) => {
    removeGroup.mutate(groupId);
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
        action={{
          label: "Back to bots",
          onClick: () => navigate({ to: "/bots" }),
        }}
      />
    );
  }

  return (
    <div className="animate-in">
      {/* Back nav */}
      <div className="mb-4">
        <Link to="/bots">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="w-4 h-4" />
            Back to bots
          </Button>
        </Link>
      </div>

      {/* Header */}
      <PageHeader
        title={`@${bot.botUsername}`}
        description={bot.botName}
        action={
          <div className="flex items-center gap-2">
            {/* Activate / Deactivate toggle */}
            <Button
              variant={bot.active ? "danger" : "secondary"}
              size="sm"
              onClick={() => toggleStatus.mutate()}
              loading={toggleStatus.isPending}
            >
              {bot.active ? (
                <>
                  <PowerOff className="w-4 h-4" />
                  Deactivate
                </>
              ) : (
                <>
                  <Power className="w-4 h-4" />
                  Activate
                </>
              )}
            </Button>
            {/* Delete permanently */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteOpen(true)}
              className="text-danger hover:bg-danger/5"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        }
      />

      {/* Status */}
      <div className="flex items-center gap-2 mb-6">
        <Badge variant={bot.active ? "success" : "neutral"} dot>
          {bot.active ? "Active" : "Inactive"}
        </Badge>
        <Badge variant="default">
          {bot.groups.length} group{bot.groups.length !== 1 ? "s" : ""}
        </Badge>
      </div>

      {/* Unhealthy alert banner */}
      {unhealthyCount > 0 && (
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-warning-light border border-yellow-200 mb-6 animate-in stagger-1">
          <AlertTriangle className="w-5 h-5 text-yellow-600 shrink-0" />
          <div>
            <div className="text-sm font-medium text-yellow-800">
              {unhealthyCount} group{unhealthyCount !== 1 ? "s" : ""} need
              {unhealthyCount === 1 ? "s" : ""} attention
            </div>
            <div className="text-xs text-yellow-700 mt-0.5">
              Click "Re-check" on each group below to diagnose and fix
            </div>
          </div>
        </div>
      )}

      {/* Personality section */}
      <Card className="mb-6 animate-in stagger-2">
        <div className="flex items-center justify-between mb-3">
          <CardTitle>Personality</CardTitle>
          {!editingPersonality && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                resetPersonality({ personality: bot.personality ?? "" });
                setEditingPersonality(true);
              }}
            >
              Edit
            </Button>
          )}
        </div>

        {editingPersonality ? (
          <form
            onSubmit={handlePersonalitySubmit(handleSavePersonality)}
            className="space-y-3"
          >
            <Textarea
              placeholder="Describe your bot's personality..."
              className="min-h-[100px]"
              {...register("personality")}
            />
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setEditingPersonality(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" loading={updateBot.isPending}>
                <Save className="w-3.5 h-3.5" />
                Save
              </Button>
            </div>
          </form>
        ) : (
          <p className="text-sm text-text-secondary">
            {bot.personality || (
              <span className="text-text-tertiary italic">
                Using default Shantajor personality
              </span>
            )}
          </p>
        )}
      </Card>

      {/* Groups section */}
      <div className="animate-in stagger-3">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-text-primary">
            Assigned Groups
          </h2>
          <Button size="sm" onClick={() => setAddGroupOpen(true)}>
            <Plus className="w-4 h-4" />
            Add Group
          </Button>
        </div>

        {bot.groups.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Bot className="w-6 h-6" />}
              title="No groups assigned"
              description="Add a Telegram group to start using this bot"
              action={{
                label: "Add Group",
                onClick: () => setAddGroupOpen(true),
              }}
            />
          </Card>
        ) : (
          <div className="space-y-3">
            {bot.groups.map((assignment, i) => (
              <div
                key={assignment.id}
                className={`animate-in stagger-${Math.min(i + 1, 6)}`}
              >
                <BotGroupCard
                  assignment={assignment}
                  onVerify={handleVerify}
                  onRemove={handleRemoveGroup}
                  verifying={verifyGroup.isPending}
                  removing={removeGroup.isPending}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Group Dialog */}
      <AddGroupDialog
        open={addGroupOpen}
        onClose={() => setAddGroupOpen(false)}
        botUsername={bot.botUsername}
        onSubmit={(data) => {
          addGroup.mutate(data, {
            onSuccess: () => setAddGroupOpen(false),
          });
        }}
        loading={addGroup.isPending}
      />

      {/* Delete Bot Confirmation */}
      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogHeader onClose={() => setDeleteOpen(false)}>
          <DialogTitle>Delete Bot</DialogTitle>
        </DialogHeader>
        <DialogBody>
          <p className="text-sm text-text-secondary">
            Are you sure you want to permanently delete{" "}
            <span className="font-semibold text-text-primary">
              @{bot.botUsername}
            </span>
            ? This will remove the bot and all its group assignments. This
            action cannot be undone.
          </p>
        </DialogBody>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setDeleteOpen(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleDeleteBot}
            loading={deleteBot.isPending}
          >
            <Trash2 className="w-4 h-4" />
            Delete permanently
          </Button>
        </DialogFooter>
      </Dialog>
    </div>
  );
}
