import { useState } from "react";
import { RefreshCw, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OnboardingStatusBadge } from "./onboarding-status-badge";
import { FixStepsAccordion } from "./fix-steps-accordion";
import type { RegisteredBotDetail, VerifyBotResponse } from "@/lib/types";

interface BotGroupCardProps {
  bot: RegisteredBotDetail;
  onVerify: () => Promise<VerifyBotResponse>;
  verifying?: boolean;
}

export function BotGroupCard({ bot, onVerify, verifying }: BotGroupCardProps) {
  const [verifyResult, setVerifyResult] = useState<VerifyBotResponse | null>(null);

  const displayStatus = verifyResult ? verifyResult.status : bot.onboardingStatus;
  const displayNotes = verifyResult ? verifyResult.notes : bot.onboardingNotes;
  const fixStepsA = verifyResult?.fixStepsA ?? bot.fixStepsA;
  const fixStepsB = verifyResult?.fixStepsB ?? bot.fixStepsB;
  const needsFix = displayStatus === "warning" || displayStatus === "blocked";

  const handleVerify = async () => {
    try {
      const result = await onVerify();
      setVerifyResult(result);
    } catch {
      // error handled by hook toast
    }
  };

  return (
      <Card padding="none">
        <div className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium text-text-primary truncate">
                {bot.groupTitle ?? `Group ${bot.groupId}`}
              </span>
                <OnboardingStatusBadge status={displayStatus} />
              </div>
              <div className="text-xs text-text-tertiary mt-1">
                ID: {bot.groupId}
              </div>
            </div>

            <Button
                variant="ghost"
                size="sm"
                onClick={handleVerify}
                disabled={verifying}
                className="shrink-0"
            >
              {verifying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
              )}
              Re-check
            </Button>
          </div>

          {displayNotes && (
              <p className="text-xs text-text-secondary mt-2 bg-warning-light/50 rounded-lg px-3 py-2">
                {displayNotes}
              </p>
          )}

          {needsFix && (
              <FixStepsAccordion stepsA={fixStepsA} stepsB={fixStepsB} />
          )}

          {bot.lastVerifiedAt && (
              <div className="text-[10px] text-text-tertiary mt-2">
                Last checked{" "}
                {new Date(bot.lastVerifiedAt).toLocaleString()}
              </div>
          )}
        </div>
      </Card>
  );
}