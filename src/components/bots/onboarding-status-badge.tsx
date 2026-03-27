import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import type { OnboardingStatus } from "@/lib/types";

interface OnboardingStatusBadgeProps {
    status: OnboardingStatus;
}



export function OnboardingStatusBadge({ status }: OnboardingStatusBadgeProps) {
    const { t } = useTranslation();
    const variantMap: Record<OnboardingStatus, "success" | "warning" | "danger" | "neutral"> = {
        healthy: "success", warning: "warning", blocked: "danger", pending: "neutral",
    };
    const variant = variantMap[status];
    const label = t(`groups.detail.health.status.${status}`);
    return (
        <Badge variant={variant} dot>
            {label}
        </Badge>
    );
}