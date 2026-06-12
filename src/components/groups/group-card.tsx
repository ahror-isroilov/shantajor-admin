import {Link} from "@tanstack/react-router";
import {formatDistanceToNow} from "date-fns";
import {ru as ruLocale} from "date-fns/locale/ru";
import {ChevronRight} from "lucide-react";
import {UsersGroupRounded} from "@solar-icons/react";
import {Card} from "@/components/ui/card";
import {Badge} from "@/components/ui/badge";
import type {GroupSummary} from "@/lib/types";
import {useHaptics} from "@/hooks/use-haptics.ts";
import {useTranslation} from "react-i18next";
import {cn} from "@/lib/utils";

interface GroupCardProps {
    group: GroupSummary;
}

type HealthKey = "healthy" | "warning" | "blocked" | "pending";

/**
 * One card, one job (§10.6): name + exactly one status chip + one key metric
 * (members) + last activity. Everything else (directives, token usage, ID)
 * lives on the detail screen. Attention-needing groups get a colored ring so
 * the eye lands on them first (§10.2).
 */
export function GroupCard({group}: GroupCardProps) {
    const { t, i18n } = useTranslation();
    const {selection} = useHaptics();

    const health = (group.onboardingStatus ?? "pending") as HealthKey;
    const attention = group.active && (health === "warning" || health === "blocked");

    // Collapse the many possible states into a single status chip.
    const status: { variant: "success" | "warning" | "danger" | "neutral"; label: string } =
        attention
            ? { variant: health === "blocked" ? "danger" : "warning", label: t(`groupCard.health.${health}`) }
            : !group.active
                ? { variant: "neutral", label: t("groupCard.inactive") }
                : { variant: "success", label: t("groupCard.active") };

    return (
        <Link
            to="/groups/$groupId"
            onClick={() => selection()}
            params={{groupId: String(group.groupId)}}
            className="block"
        >
            <Card
                hoverable
                padding="none"
                className={cn(
                    attention && "ring-1 ring-inset",
                    attention && (health === "blocked" ? "ring-zk-danger/40" : "ring-zk-warning/40"),
                )}
            >
                <div className="flex items-center gap-3 p-4">
                    <div className="min-w-0 flex-1">
                        {/* Title + single status chip — title truncates so emoji/long
                            names never push the chip off-screen (§10.6). */}
                        <div className="flex items-center gap-2">
                            <h3 className="min-w-0 flex-1 truncate text-zk-body-md text-zk">
                                {group.title}
                            </h3>
                            <Badge variant={status.variant} dot className="shrink-0">
                                {status.label}
                            </Badge>
                        </div>

                        {/* Key metric + last activity */}
                        <div className="flex items-center justify-between gap-3 mt-2 text-zk-caption text-zk-tertiary">
                            <span className="flex items-center gap-1.5 shrink-0">
                                <UsersGroupRounded size={14} weight="LineDuotone" />
                                <span className="zk-tnum">{group.memberCount}</span>{" "}
                                {t(group.memberCount !== 1 ? "common.members_plural" : "common.members")}
                            </span>
                            {group.lastActiveAt && (
                                <span className="truncate">
                                    {formatDistanceToNow(new Date(group.lastActiveAt), {
                                        addSuffix: true,
                                        ...(i18n.language === "ru" ? { locale: ruLocale } : {}),
                                    })}
                                </span>
                            )}
                        </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zk-tertiary shrink-0" />
                </div>
            </Card>
        </Link>
    );
}
