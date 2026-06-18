import { type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { DangerTriangle } from "@solar-icons/react";
import { Button } from "./button";
import { cn } from "@/lib/utils";

/**
 * Zyrak ErrorState (design system §10.4, §10.10).
 * The non-blocking "this section failed to load" state — a centered danger-tinted
 * block with a retry action. Never a blocking modal. Use on list/card screens when
 * the initial fetch errors so the user gets an inline recovery path instead of a
 * blank screen or a silent failure.
 *
 *   {isError && <ErrorState onRetry={refetch} />}
 */
interface ErrorStateProps {
    /** Re-run the failed fetch. */
    onRetry: () => void;
    /** Loading flag for the retry button (e.g. `isFetching`). */
    retrying?: boolean;
    title?: string;
    description?: string;
    icon?: ReactNode;
    className?: string;
}

export function ErrorState({ onRetry, retrying, title, description, icon, className }: ErrorStateProps) {
    const { t } = useTranslation();
    return (
        <div className={cn("flex flex-col items-center justify-center py-16 px-6 text-center", className)}>
            <div className="w-14 h-14 rounded-zk-md bg-zk-danger-tint flex items-center justify-center text-zk-danger mb-4">
                {icon ?? <DangerTriangle size={26} weight="BoldDuotone" />}
            </div>
            <h3 className="text-zk-h2 text-zk mb-1.5">{title ?? t("common.errorTitle")}</h3>
            <p className="text-zk-caption text-zk-secondary max-w-xs leading-relaxed">
                {description ?? t("common.errorDesc")}
            </p>
            <Button variant="secondary" size="md" className="mt-5" loading={retrying} onClick={onRetry}>
                {t("common.retry")}
            </Button>
        </div>
    );
}
