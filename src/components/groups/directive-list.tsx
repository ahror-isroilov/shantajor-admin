import { format } from "date-fns";
import { formatRelativeTime } from "@/lib/format-date";
import { Scroll, Clock, AlertCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { DirectiveSummary } from "@/lib/types";

interface DirectiveListProps {
    directives: DirectiveSummary[] | undefined;
    isLoading: boolean;
}

export function DirectiveList({ directives, isLoading }: DirectiveListProps) {
    const { t } = useTranslation();

    if (isLoading) {
        return (
            <div className="space-y-3">
                <Skeleton className="h-16 w-full rounded-2xl" />
                <Skeleton className="h-16 w-full rounded-2xl" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <p className="zk-overline text-zk-tertiary px-1">
                {t("groupDetail.activeDirectives")}
            </p>

            {(!directives || directives.length === 0) ? (
                <EmptyState
                    icon={<Scroll className="w-6 h-6" />}
                    title={t("groups_directives.noDirectives")}
                    description={t("groups_directives.noDirectivesDesc")}
                    className="py-10"
                />
            ) : (
                <div className="space-y-3">
                    {directives.map((d) => (
                        <DirectiveCard key={d.id} directive={d} />
                    ))}
                </div>
            )}
        </div>
    );
}

function DirectiveCard({ directive }: { directive: DirectiveSummary }) {
    const { t, i18n } = useTranslation();
    const isExpiring = directive.expiresAt !== null;

    return (
        <div className="zk-card p-3.5">
            <div className="flex items-start justify-between gap-2">
                <p className="text-zk-body-md text-zk flex-1">
                    {directive.directive}
                </p>
                <Badge variant={directive.active ? "success" : "neutral"} dot className="shrink-0">
                    {directive.active ? t("directive.active") : t("directive.expired")}
                </Badge>
            </div>

            {directive.rawText && directive.rawText !== directive.directive && (
                <p className="text-zk-caption text-zk-tertiary mt-1.5 italic">
                    "{directive.rawText}"
                </p>
            )}

            <div className="flex items-center gap-3 mt-2 text-[11px] text-zk-tertiary">
                <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatRelativeTime(directive.issuedAt, i18n.language)}
                </span>
                {isExpiring && directive.expiresAt && (
                    <span className="flex items-center gap-1 text-zk-warning">
                        <AlertCircle className="w-3 h-3" />
                        {t("directive.expires")} {format(new Date(directive.expiresAt), "dd.MM HH:mm")}
                    </span>
                )}
            </div>
        </div>
    );
}