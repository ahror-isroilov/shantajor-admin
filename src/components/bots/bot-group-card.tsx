import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { RefreshCw, Trash2, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OnboardingStatusBadge } from "./onboarding-status-badge";
import { FixStepsAccordion } from "./fix-steps-accordion";
import type { BotGroupAssignment, VerifyGroupResponse } from "@/lib/types";

interface BotGroupCardProps {
  assignment: BotGroupAssignment;
  onVerify: (groupId: number) => Promise<VerifyGroupResponse>;
  onRemove: (groupId: number) => void;
  verifying?: boolean;
  removing?: boolean;
}

export function BotGroupCard({
  assignment,
  onVerify,
  onRemove,
  verifying,
  removing,
}: BotGroupCardProps) {
  const [verifyResult, setVerifyResult] = useState<VerifyGroupResponse | null>(
    null,
  );

  const needsFix =
    assignment.onboardingStatus === "warning" ||
    assignment.onboardingStatus === "blocked";

  const handleVerify = async () => {
    try {
      const result = await onVerify(assignment.groupId);
      setVerifyResult(result);
    } catch {
      // error handled by hook toast
    }
  };

  const displayStatus = verifyResult
    ? verifyResult.status
    : assignment.onboardingStatus;
  const displayNotes = verifyResult
    ? verifyResult.notes
    : assignment.onboardingNotes;
  const fixStepsA = verifyResult?.fixStepsA ?? [];
  const fixStepsB = verifyResult?.fixStepsB ?? [];

  return (
    <Card padding="none">
      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-text-primary truncate">
                {assignment.groupTitle ?? `Group ${assignment.groupId}`}
              </span>
              <OnboardingStatusBadge status={displayStatus} />
            </div>
            <div className="text-xs text-text-tertiary mt-1">
              ID: {assignment.groupId}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleVerify}
              disabled={verifying}
            >
              {verifying ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              Re-check
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onRemove(assignment.groupId)}
              disabled={removing}
              className="text-danger hover:bg-danger/5"
            >
              {removing ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </Button>
          </div>
        </div>

        {displayNotes && (
          <p className="text-xs text-text-secondary mt-2 bg-warning-light/50 rounded-lg px-3 py-2">
            {displayNotes}
          </p>
        )}

        {(needsFix || (verifyResult && verifyResult.status !== "healthy")) && (
          <FixStepsAccordion stepsA={fixStepsA} stepsB={fixStepsB} />
        )}

        {assignment.lastCheckedAt && (
          <div className="text-[10px] text-text-tertiary mt-2">
            Last checked{" "}
            {formatDistanceToNow(new Date(assignment.lastCheckedAt), {
              addSuffix: true,
            })}
          </div>
        )}
      </div>
    </Card>
  );
}
