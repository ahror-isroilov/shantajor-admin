import { Badge } from "@/components/ui/badge";
import type { MoodValue } from "@/lib/types";

interface MoodBadgeProps {
  mood: MoodValue;
  size?: "sm" | "md";
}

const moodConfig: Record<
  MoodValue,
  { emoji: string; variant: "success" | "primary" | "info" | "warning" | "danger" | "neutral" }
> = {
  neutral: { emoji: "😐", variant: "neutral" },
  amused: { emoji: "😄", variant: "success" },
  engaged: { emoji: "🔥", variant: "primary" },
  bored: { emoji: "🥱", variant: "warning" },
  annoyed: { emoji: "😤", variant: "danger" },
  tired: { emoji: "😴", variant: "neutral" },
};

export function MoodBadge({ mood }: MoodBadgeProps) {
  const cfg = moodConfig[mood] ?? moodConfig.neutral;
  return (
    <Badge variant={cfg.variant}>
      {cfg.emoji} {mood}
    </Badge>
  );
}
