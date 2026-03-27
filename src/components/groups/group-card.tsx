import {Link} from "@tanstack/react-router";
import {formatDistanceToNow} from "date-fns";
import {Users, ChevronRight, Scroll, AlertTriangle} from "lucide-react";
import {Card} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import {MoodBadge} from "./mood-badge";
import {cn} from "@/lib/utils";
import type {GroupSummary} from "@/lib/types";
import {useHaptics} from "@/hooks/use-haptics.ts";
import {useTranslation} from "react-i18next";

interface GroupCardProps {
    group: GroupSummary;
}

type HealthKey = "healthy" | "warning" | "blocked" | "pending";
type HealthBadge = { variant: "success" | "warning" | "danger" | "neutral"; label: string };
const statusBadgeProps: Record<HealthKey, HealthBadge> = {
    healthy:  { variant: "success",  label: "Healthy" },
    warning:  { variant: "warning",  label: "Needs attention" },
    blocked:  { variant: "danger",   label: "Not working" },
    pending:  { variant: "neutral",  label: "Checking…" },
};

export function GroupCard({group}: GroupCardProps) {
    const { t } = useTranslation();
    const energyPercent = Math.max(0, Math.min(100, group.energy));
    const energyColor =
        energyPercent >= 60
            ? "bg-success"
            : energyPercent >= 30
                ? "bg-warning"
                : "bg-danger";
    const {selection} = useHaptics();

    const healthStatus: HealthKey = (group.onboardingStatus ?? "pending") as HealthKey;
    const badgeCfg: HealthBadge = statusBadgeProps[healthStatus];
    const showWarning = group.active && (healthStatus === "warning" || healthStatus === "blocked");

    return (
        <Link
            to="/groups/$groupId"
            onClick={() => selection()}
            params={{groupId: String(group.groupId)}}
        >
            <Card hoverable padding="none">
                <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <div className="text-sm font-semibold text-text-primary truncate">
                                    {group.title}
                                </div>
                                {showWarning && (
                                    <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0" />
                                )}
                            </div>
                            <div className="text-xs text-text-tertiary mt-0.5">
                                ID: {group.groupId}
                            </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-text-tertiary shrink-0 mt-0.5"/>
                    </div>

                    {/* Badges */}
                    <div className="flex items-center gap-2 mt-3 flex-wrap">
                        <Badge variant={group.active ? "success" : "neutral"} dot>
                            {group.active ? t("groupCard.active") : t("groupCard.inactive")}
                        </Badge>
                        {healthStatus !== "healthy" && (
                            <Badge variant={badgeCfg.variant} dot>
                                {badgeCfg.label}
                            </Badge>
                        )}
                        <MoodBadge mood={group.currentMood}/>
                        {group.activeDirectives > 0 && (
                            <Badge variant="info">
                                <Scroll className="w-3 h-3"/>
                                {t("groupCard.directives", { count: group.activeDirectives })}
                            </Badge>
                        )}
                    </div>

                    {/* Energy bar */}
                    <div className="mt-3">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="text-text-tertiary">Energy</span>
                            <span className="text-text-secondary font-medium">
                {t("groupCard.energy")} {energyPercent}/100
              </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.06] overflow-hidden">
                            <div
                                className={cn("h-full rounded-full transition-all duration-500", energyColor)}
                                style={{width: `${energyPercent}%`}}
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between mt-3 text-[11px] text-text-tertiary">
                        <div className="flex items-center gap-1">
                            <Users className="w-3 h-3"/>
                            {group.memberCount} member{group.memberCount !== 1 ? "s" : ""}
                        </div>
                        {group.lastActiveAt && (
                            <span>
                Active{" "}
                                {formatDistanceToNow(new Date(group.lastActiveAt), {
                                    addSuffix: true,
                                })}
              </span>
                        )}
                    </div>
                </div>
            </Card>
        </Link>
    );
}