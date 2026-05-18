import { Crown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "@/lib/auth";
import { useGroupToolSettings, useUpdateGroupToolSettings } from "@/hooks";
import type { GroupToolSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

const PRO_PLANS = new Set(["PRO", "BUSINESS", "ENTERPRISE"]);

function isPro(plan: string | undefined) {
    return PRO_PLANS.has((plan ?? "FREE").toUpperCase());
}

interface ToolRowProps {
    label: string;
    checked: boolean;
    disabled: boolean;
    proGated: boolean;
    saving: boolean;
    onToggle: () => void;
}

function ToolRow({ label, checked, disabled, proGated, saving, onToggle }: ToolRowProps) {
    const { t } = useTranslation();
    return (
        <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
                <p className={cn("text-sm font-medium leading-tight", disabled ? "text-text-tertiary" : "text-text-primary")}>
                    {label}
                </p>
                {proGated && (
                    <span className="inline-flex items-center gap-1 mt-0.5 text-[10px] font-semibold text-warning">
                        <Crown className="w-3 h-3" />
                        {t("tools.proRequired")}
                    </span>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                disabled={disabled || saving}
                onClick={onToggle}
                className={cn(
                    "relative shrink-0 w-11 h-6 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2",
                    checked && !disabled ? "bg-primary-500" : "bg-black/[0.12] dark:bg-white/[0.15]",
                    (disabled || saving) && "opacity-40 cursor-not-allowed",
                )}
            >
                <span
                    className={cn(
                        "absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200",
                        checked ? "translate-x-5" : "translate-x-0",
                    )}
                />
            </button>
        </div>
    );
}

interface GroupToolSettingsPanelProps {
    groupId: number;
}

export function GroupToolSettingsPanel({ groupId }: GroupToolSettingsPanelProps) {
    const { t } = useTranslation();
    const { user } = useAuth();
    const hasPro = isPro(user?.plan);

    const { data: settings, isLoading } = useGroupToolSettings(groupId);
    const update = useUpdateGroupToolSettings(groupId);

    function toggle(field: keyof GroupToolSettings) {
        if (!settings) return;
        update.mutate({ ...settings, [field]: !settings[field] });
    }

    const rows: { field: keyof GroupToolSettings; labelKey: string; proOnly: boolean }[] = [
        { field: "moderationEnabled",     labelKey: "tools.moderation",     proOnly: true },
        { field: "deleteSpamEnabled",     labelKey: "tools.deleteSpam",     proOnly: true },
        { field: "deleteSensitiveEnabled",labelKey: "tools.deleteSensitive", proOnly: true },
        { field: "remindersEnabled",      labelKey: "tools.reminders",      proOnly: false },
        { field: "summarizeEnabled",      labelKey: "tools.summarize",      proOnly: false },
    ];

    if (isLoading) {
        return (
            <div className="rounded-3xl overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.06]">
                {rows.map((_, i) => (
                    <div key={i} className="h-14 animate-pulse" />
                ))}
            </div>
        );
    }

    if (!settings) return null;

    return (
        <div className="rounded-3xl overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.06]">
            {rows.map(({ field, labelKey, proOnly }) => {
                const gated = proOnly && !hasPro;
                return (
                    <ToolRow
                        key={field}
                        label={t(labelKey)}
                        checked={gated ? false : settings[field]}
                        disabled={gated}
                        proGated={gated}
                        saving={update.isPending}
                        onToggle={() => toggle(field)}
                    />
                );
            })}
        </div>
    );
}
