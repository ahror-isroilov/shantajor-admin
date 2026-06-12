import { TokenUsageBar } from "@/components/ui/token-usage-bar";
import { cn } from "@/lib/utils";
import { AltArrowRight, Restart, SmileSquare, TrashBinMinimalistic } from "@solar-icons/react";
import { formatDistanceToNow } from "date-fns";
import { ru as ruLocale } from "date-fns/locale/ru";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { OnboardingStatusBadge } from "./onboarding-status-badge";
import { useReactivateBot } from "@/hooks";
import type { RegisteredBot } from "@/lib/types";
import { Link } from "@tanstack/react-router";

interface BotCardProps {
    bot: RegisteredBot;
    onPermanentDeleteConfirm?: (bot: RegisteredBot) => void;
}

/**
 * One card, one job (§10.6): @username + name + exactly one status chip + one
 * type chip + last activity + the one key metric (token usage, labeled). No
 * duplicate / mixed-language chips. Attention bots get a colored ring (§10.2).
 */
export function BotCard({ bot, onPermanentDeleteConfirm }: BotCardProps) {
    const { t, i18n } = useTranslation();
    const reactivate = useReactivateBot();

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
    const personaLabel = customPersonaLabel ?? (PERSONA_LABELS[bot.personaTemplate] ?? bot.personaTemplate);

    const attention = bot.groupId != null && (bot.onboardingStatus === "warning" || bot.onboardingStatus === "blocked");

    const dateStr = formatDistanceToNow(new Date(bot.registeredAt), {
        addSuffix: true,
        ...(i18n.language === "ru" ? { locale: ruLocale } : {}),
    });

    if (!bot.active) {
        return (
            <Card padding="none">
                <div className="p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-zk-sm bg-black/[0.05] dark:bg-white/[0.06] flex items-center justify-center shrink-0">
                            <SmileSquare size={20} className="text-zk-tertiary" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-zk-body-md text-zk-secondary truncate">@{bot.botUsername}</div>
                            <div className="text-zk-caption text-zk-tertiary truncate mt-0.5">{bot.botName}</div>
                        </div>
                        <Badge variant="neutral" dot className="shrink-0">{t("bots.deactivated")}</Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                        <Button size="sm" variant="secondary" loading={reactivate.isPending} onClick={() => reactivate.mutate(bot.id)}>
                            {!reactivate.isPending && <Restart size={14} />}
                            {t("botCard.reactivate")}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => onPermanentDeleteConfirm?.(bot)}>
                            <TrashBinMinimalistic size={14} />
                            {t("botCard.deletePermanently")}
                        </Button>
                    </div>
                </div>
            </Card>
        );
    }

    return (
        <Link to="/bots/$botId" params={{ botId: String(bot.id) }} className="block">
            <Card
                hoverable
                padding="none"
                className={cn(
                    attention && "ring-1 ring-inset",
                    attention && (bot.onboardingStatus === "blocked" ? "ring-zk-danger/40" : "ring-zk-warning/40"),
                )}
            >
                <div className="p-4">
                    <div className="flex items-center gap-3">
                        <div
                            className={cn(
                                "w-10 h-10 rounded-zk-sm flex items-center justify-center shrink-0",
                                customIcon ? "text-xl" : "",
                                !customColor && "bg-zk-accent-tint text-zk-accent",
                            )}
                            style={customColor ? { backgroundColor: `${customColor}20` } : undefined}
                        >
                            {customIcon ? customIcon : <SmileSquare size={20} />}
                        </div>
                        <div className="min-w-0 flex-1">
                            <div className="text-zk-body-md text-zk truncate">@{bot.botUsername}</div>
                            <div className="text-zk-caption text-zk-tertiary truncate mt-0.5">{bot.botName}</div>
                        </div>
                        <AltArrowRight size={16} className="text-zk-tertiary shrink-0" />
                    </div>

                    {/* Max two chips: one status, one type */}
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                        {bot.groupId != null
                            ? <OnboardingStatusBadge status={bot.onboardingStatus} />
                            : <Badge variant="neutral">{t("bots.detail.group.noGroup")}</Badge>}
                        <Badge variant="default">{personaLabel}</Badge>
                    </div>

                    {/* group + last activity */}
                    <div className="flex items-center justify-between gap-3 mt-3 text-zk-caption text-zk-tertiary">
                        {bot.groupId != null && bot.groupTitle
                            ? <span className="truncate">{bot.groupTitle}</span>
                            : <span />}
                        <span className="shrink-0">{t("botCard.registered", { date: dateStr })}</span>
                    </div>

                    {/* One key metric — labeled so the fraction is never bare (§10.5) */}
                    <TokenUsageBar tokenUsage={bot.tokenUsage} compact label={t("botCard.tokenUsage24h")} />
                </div>
            </Card>
        </Link>
    );
}
