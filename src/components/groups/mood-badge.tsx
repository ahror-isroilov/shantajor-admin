import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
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
    const { t } = useTranslation();
    if (!mood) return null;
    const cfg = moodConfig[mood] ?? moodConfig.neutral;
    const safeMood = mood in moodConfig ? mood : "neutral";
    return (
        <Badge variant={cfg.variant}>
            {cfg.emoji} {t(`moodBadge.${safeMood}`, { defaultValue: mood })}
        </Badge>
    );
}