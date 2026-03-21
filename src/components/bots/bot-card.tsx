import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Bot, AlertTriangle, ChevronRight, PlusCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OnboardingStatusBadge } from "./onboarding-status-badge";
import type { RegisteredBot } from "@/lib/types";

const PERSONA_LABELS: Record<string, string> = {
  SHANTAJOR: "Shantajor",
  BUSINESS_ASSISTANT: "Business Assistant",
  COMMUNITY_MANAGER: "Community Manager",
  CUSTOM: "Custom",
};

interface BotCardProps {
  bot: RegisteredBot;
  onAddToGroup?: (botId: number) => void;
}

export function BotCard({ bot, onAddToGroup }: BotCardProps) {
  const needsAttention =
      bot.onboardingStatus === "warning" || bot.onboardingStatus === "blocked";

  return (
      <Link to="/bots/$botId" params={{ botId: String(bot.id) }}>
        <Card hoverable padding="none">
          <div className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-primary-500" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-text-primary truncate">
                    @{bot.botUsername}
                  </div>
                  <div className="text-xs text-text-tertiary mt-0.5 truncate">
                    {bot.botName}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0 mt-1" />
            </div>

            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <Badge variant={bot.active ? "success" : "neutral"} dot>
                {bot.active ? "Active" : "Inactive"}
              </Badge>
              <Badge variant="default">
                {PERSONA_LABELS[bot.personaTemplate] ?? bot.personaTemplate}
              </Badge>
              {bot.groupId != null ? (
                  <OnboardingStatusBadge status={bot.onboardingStatus} />
              ) : (
                  <Badge variant="neutral">No group</Badge>
              )}
              {needsAttention && (
                  <Badge variant="warning">
                    <AlertTriangle className="w-3 h-3" />
                    Needs attention
                  </Badge>
              )}
            </div>

            {bot.groupId != null && bot.groupTitle && (
                <div className="text-xs text-text-secondary mt-2 truncate">
                  {bot.groupTitle}
                </div>
            )}

            {bot.groupId == null && onAddToGroup && (
                <div className="mt-3">
                  <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.preventDefault();
                        onAddToGroup(bot.id);
                      }}
                      className="text-primary-500 hover:bg-primary-50 -ml-1"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Add to Group
                  </Button>
                </div>
            )}

            <div className="text-[11px] text-text-tertiary mt-3">
              Registered{" "}
              {formatDistanceToNow(new Date(bot.registeredAt), {
                addSuffix: true,
              })}
            </div>
          </div>
        </Card>
      </Link>
  );
}