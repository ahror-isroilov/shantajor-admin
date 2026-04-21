import { formatDistanceToNow, format } from "date-fns";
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
            <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-widest px-1">
                {t("groupDetail.activeDirectives")}
            </p>

            {(!directives || directives.length === 0) ? (
                <EmptyState
                    icon={<Scroll className="w-6 h-6" />}
                    title={t("groups_directives.noDirectives")}
                    description={t("groups_directives.noDirectivesDesc")}
                    className="py-8"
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
    const { t } = useTranslation();
    const isExpiring = directive.expiresAt !== null;

    return (
        <div className="rounded-2xl border border-border-subtle bg-white dark:bg-white/[0.03] p-3.5">
            <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-text-primary font-medium flex-1">
                    {directive.directive}
                </p>
                <Badge variant={directive.active ? "success" : "neutral"} dot>
                    {directive.active ? t("directive.active") : t("directive.expired")}
                </Badge>
            </div>

            {directive.rawText && directive.rawText !== directive.directive && (
                <p className="text-xs text-text-tertiary mt-1.5 italic">
                    "{directive.rawText}"
                </p>
            )}

            <div className="flex items-center gap-3 mt-2 text-[11px] text-text-tertiary">
                <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(directive.issuedAt), { addSuffix: true })}
                </span>
                {isExpiring && directive.expiresAt && (
                    <span className="flex items-center gap-1 text-warning">
                        <AlertCircle className="w-3 h-3" />
                        {t("directive.expires")} {format(new Date(directive.expiresAt), "MMM d, HH:mm")}
                    </span>
                )}
            </div>
        </div>
    );
}