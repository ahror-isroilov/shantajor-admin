import { Badge } from "@/components/ui/badge";
import type { OnboardingStatus } from "@/lib/types";

interface OnboardingStatusBadgeProps {
  status: OnboardingStatus;
}

const config: Record<
    OnboardingStatus,
    { variant: "success" | "warning" | "danger" | "neutral"; label: string }
> = {
  healthy: { variant: "success", label: "Group healthy" },
  warning: { variant: "warning", label: "Attention needed" },
  blocked: { variant: "danger", label: "Not working" },
  pending: { variant: "neutral", label: "Checking..." },
};

export function OnboardingStatusBadge({ status }: OnboardingStatusBadgeProps) {
  const { variant, label } = config[status];
  return (
      <Badge variant={variant} dot>
        {label}
      </Badge>
  );
}