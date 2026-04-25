import {Link} from "@tanstack/react-router";
import {formatDistanceToNow} from "date-fns";
import {ChevronRight, Scroll} from "lucide-react";
import {UsersGroupRounded} from "@solar-icons/react";
import {Card} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {MoodBadge} from "./mood-badge";
import {TokenUsageBar} from "@/components/ui/token-usage-bar";
import {cn} from "@/lib/utils";
import type {GroupSummary} from "@/lib/types";
import {useHaptics} from "@/hooks/use-haptics.ts";
import {useTranslation} from "react-i18next";

interface GroupCardProps {
    group: GroupSummary;
}

type HealthKey = "healthy" | "warning" | "blocked" | "pending";
type HealthBadge = { variant: "success" | "warning" | "danger" | "neutral"; labelKey: string };
const statusBadgeProps: Record<HealthKey, HealthBadge> = {
    healthy:  { variant: "success",  labelKey: "groupCard.health.healthy" },
    warning:  { variant: "warning",  labelKey: "groupCard.health.warning" },
    blocked:  { variant: "danger",   labelKey: "groupCard.health.blocked" },
    pending:  { variant: "neutral",  labelKey: "groupCard.health.pending" },
};

function EnergyBars({ percent }: { percent: number }) {
    const activeColor =
        percent >= 60 ? "bg-success" :
            percent >= 30 ? "bg-warning" : "bg-danger";

    return (
        <div className="flex items-end gap-[3px]" title={`${percent}/100`}>
            {[20, 40, 60, 80, 100].map((threshold, i) => {
                const active = percent >= threshold;
                return (
                    <div
                        key={i}
                        className={cn(
                            "w-[4px] rounded-sm transition-all duration-500",
                            active ? activeColor : "bg-black/[0.10] dark:bg-white/[0.14]",
                        )}
                        style={{ height: "8px" }}
                    />
                );
            })}
        </div>
    );
}

export function GroupCard({group}: GroupCardProps) {
    const { t } = useTranslation();
    const energyPercent = Math.max(0, Math.min(100, group.energy));
    const {selection} = useHaptics();

    const healthStatus: HealthKey = (group.onboardingStatus ?? "pending") as HealthKey;
    const badgeCfg: HealthBadge = statusBadgeProps[healthStatus];
    const showWarning = group.active && (healthStatus === "warning" || healthStatus === "blocked");

    return (
        <Link
            to="/groups/$groupId"
            onClick={() => selection()}
            params={{groupId: String(group.groupId)}}
            className="block"
        >
            <Card hoverable padding="none">
                <div className="p-5">
                    {/* Title row — warning badge next to title */}
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                                <div className="text-sm font-semibold text-text-primary truncate">
                                    {group.title}
                                </div>
                                {showWarning && (
                                    <Badge variant={badgeCfg.variant} dot>
                                        {t(badgeCfg.labelKey)}
                                    </Badge>
                                )}
                            </div>
                            <div className="text-xs text-text-tertiary mt-0.5">
                                ID: {group.groupId}
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0 mt-0.5"/>
                    </div>

                    {/* Badges + energy bars on the same line */}
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                        <Badge variant={group.active ? "success" : "neutral"} dot>
                            {group.active ? t("groupCard.active") : t("groupCard.inactive")}
                        </Badge>
                        {healthStatus !== "healthy" && !showWarning && (
                            <Badge variant={badgeCfg.variant} dot>
                                {t(badgeCfg.labelKey)}
                            </Badge>
                        )}
                        <MoodBadge mood={group.currentMood}/>
                        {group.activeDirectives > 0 && (
                            <Badge variant="info">
                                <Scroll className="w-3 h-3"/>
                                {t("groupCard.directives", { count: group.activeDirectives })}
                            </Badge>
                        )}
                        {/* Energy signal bars — inline with badges */}
                        <div className="flex items-center gap-1 ml-auto shrink-0">
                            <EnergyBars percent={energyPercent} />
                            <span className="text-[11px] text-text-tertiary font-medium tabular-nums">{energyPercent}</span>
                        </div>
                    </div>

                    {/* Footer: members + last active */}
                    <div className="flex items-center justify-between mt-3 text-[11px] text-text-tertiary">
                        <div className="flex items-center gap-1">
                            <UsersGroupRounded size={13} weight="LineDuotone" />
                            {group.memberCount} {t(group.memberCount !== 1 ? "common.members_plural" : "common.members")}
                        </div>
                        {group.lastActiveAt && (
                            <span>
                                {formatDistanceToNow(new Date(group.lastActiveAt), { addSuffix: true })}
                            </span>
                        )}
                    </div>
                    <TokenUsageBar tokenUsage={group.tokenUsage} compact />
                </div>
            </Card>
        </Link>
    );
}