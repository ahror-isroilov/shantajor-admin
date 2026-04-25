import { TokenUsageBar } from "@/components/ui/token-usage-bar";
import { cn } from "@/lib/utils";
import {AddCircle, AltArrowRight, DangerTriangle, Restart, SmileSquare, TrashBinMinimalistic} from "@solar-icons/react";
import { formatDistanceToNow } from "date-fns";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OnboardingStatusBadge } from "./onboarding-status-badge";
import { useReactivateBot } from "@/hooks";
import type { RegisteredBot } from "@/lib/types";
import {Link} from "@tanstack/react-router";



interface BotCardProps {
    bot: RegisteredBot;
    onAddToGroup?: (botId: number) => void;
    onPermanentDeleteConfirm?: (bot: RegisteredBot) => void;
}

export function BotCard({ bot, onAddToGroup, onPermanentDeleteConfirm }: BotCardProps) {
    const { t } = useTranslation();
    const PERSONA_LABELS: Record<string, string> = {
        ZYRAK: t("botCard.personas.ZYRAK"),
        BUSINESS_ASSISTANT: t("botCard.personas.BUSINESS_ASSISTANT"),
        COMMUNITY_MANAGER: t("botCard.personas.COMMUNITY_MANAGER"),
        CUSTOM: t("botCard.personas.CUSTOM"),
    };
    const isCustom = bot.personaTemplate === "CUSTOM";
    const customIcon = isCustom && bot.personaIcon ? bot.personaIcon : null;
    const customColor = isCustom && bot.personaColor ? bot.personaColor : null;
    const customPersonaLabel = isCustom && bot.personaDescription
        ? (() => {
            const first = bot.personaDescription.split(/[.!?]/)[0]?.trim() ?? "";
            return first.length <= 32 ? first : first.slice(0, 28).trimEnd() + "…";
        })()
        : null;
    const needsAttention =
        bot.onboardingStatus === "warning" || bot.onboardingStatus === "blocked";
    const reactivate = useReactivateBot();

    if (!bot.active) {
        return (
            <Card padding="none">
                <div className="p-5 opacity-60">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-xl bg-black/5 dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                                <SmileSquare size={20} className="text-text-tertiary" />
                            </div>
                            <div className="min-w-0">
                                <div className="text-sm font-semibold text-text-secondary truncate">
                                    @{bot.botUsername}
                                </div>
                                <div className="text-xs text-text-tertiary mt-0.5 truncate">
                                    {bot.botName}
                                </div>
                            </div>
                        </div>
                        <Badge variant="neutral" dot>Deactivated</Badge>
                    </div>
                    <div className="text-[11px] text-text-tertiary mt-3">
                        {customPersonaLabel ?? (PERSONA_LABELS[bot.personaTemplate] ?? bot.personaTemplate)}
                    </div>
                    <TokenUsageBar tokenUsage={bot.tokenUsage} compact />
                </div>

                {/* Actions row — outside the opacity wrapper */}
                <div className="px-5 pb-4 flex items-center gap-2 -mt-1">
                    <Button
                        size="sm"
                        variant="secondary"
                        loading={reactivate.isPending}
                        onClick={() => reactivate.mutate(bot.id)}
                    >
                        {!reactivate.isPending && <Restart size={14} />}
                        Reactivate
                    </Button>
                    <Button
                        size="sm"
                        variant="danger"
                        onClick={() => onPermanentDeleteConfirm?.(bot)}
                    >
                        <TrashBinMinimalistic size={14} />
                        Delete permanently
                    </Button>
                </div>
            </Card>
        );
    }

    return (
        <Link to="/bots/$botId" params={{ botId: String(bot.id) }} className="group block">
            <Card hoverable padding="none">
                <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                            <div
                                className={cn(
                                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                                    customIcon ? "text-xl" : "",
                                    !customColor && "bg-primary-50 dark:bg-primary-500/15",
                                )}
                                style={customColor ? { backgroundColor: `${customColor}20` } : undefined}
                            >
                                {customIcon
                                    ? customIcon
                                    : <SmileSquare size={20} className="text-primary-500" />
                                }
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
                        {/* Mobile: chevron only */}
                        <AltArrowRight size={16} className="text-text-tertiary lg:hidden" />
                        {/* Desktop: labeled button */}
                        <span className="hidden lg:inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary group-hover:bg-primary-50 group-hover:text-primary-600 dark:group-hover:bg-primary-500/15 dark:group-hover:text-primary-400 transition-colors shrink-0 whitespace-nowrap">
                            {t("botCard.open")}
                            <AltArrowRight size={14} />
                        </span>
                    </div>

                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                        <Badge variant="default">
                            {customPersonaLabel ?? (PERSONA_LABELS[bot.personaTemplate] ?? bot.personaTemplate)}
                        </Badge>
                        {bot.groupId != null ? (
                            <OnboardingStatusBadge status={bot.onboardingStatus} />
                        ) : (
                            <Badge variant="neutral">{t("bots.detail.group.noGroup")}</Badge>
                        )}
                        {needsAttention && (
                            <Badge variant="warning">
                                <DangerTriangle size={12} />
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
                                className="text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-500/15 -ml-1"
                            >
                                <AddCircle size={14} />
                                Add to Group
                            </Button>
                        </div>
                    )}

                    <div className="text-[11px] text-text-tertiary mt-3">
                        {t("botCard.registered", { date: formatDistanceToNow(new Date(bot.registeredAt), { addSuffix: true }) })}
                    </div>
                    <TokenUsageBar tokenUsage={bot.tokenUsage} compact />
                </div>
            </Card>
        </Link>
    );
}