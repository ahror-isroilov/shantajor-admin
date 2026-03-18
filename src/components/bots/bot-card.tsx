import { Link } from "@tanstack/react-router";
import { formatDistanceToNow } from "date-fns";
import { Bot, AlertTriangle, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RegisteredBot } from "@/lib/types";

interface BotCardProps {
  bot: RegisteredBot;
}

export function BotCard({ bot }: BotCardProps) {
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
              {bot.groupCount} group{bot.groupCount !== 1 ? "s" : ""}
            </Badge>
            {bot.unhealthyGroupCount > 0 && (
              <Badge variant="warning">
                <AlertTriangle className="w-3 h-3" />
                {bot.unhealthyGroupCount} need{bot.unhealthyGroupCount === 1 ? "s" : ""} attention
              </Badge>
            )}
          </div>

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
