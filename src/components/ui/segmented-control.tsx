import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";

/**
 * Zyrak SegmentedControl (design system §5 — one segmented pattern only).
 *
 * The single in-page tab / option-segment style, extracted from the version that
 * was inlined in group-detail, bot-detail and the knowledge base: a subtle track
 * with the active segment lifted onto `--bg-elevated` + accent text/icon. Use it
 * everywhere a small set of mutually exclusive choices needs one clear selection
 * (sub-tabs, the theme switch, …) so we never ship two segmented-control styles.
 *
 *   <SegmentedControl
 *     value={theme}
 *     onChange={setTheme}
 *     options={[
 *       { value: "light",  label: "Yorug'", icon: (a) => <Sun2 weight={a ? "BoldDuotone" : "LineDuotone"} /> },
 *       ...
 *     ]}
 *   />
 */
export interface SegmentedOption<T extends string> {
    value: T;
    label: string;
    /** Optional leading icon; receives the active state so callers can swap weight. */
    icon?: (active: boolean) => ReactNode;
}

interface SegmentedControlProps<T extends string> {
    options: SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
    /** Fill the track to full width with equal segments (default) or hug content. */
    fluid?: boolean;
    /** Disable the built-in selection haptic (caller fires its own). */
    disableHaptics?: boolean;
    className?: string;
}

export function SegmentedControl<T extends string>({
    options,
    value,
    onChange,
    fluid = true,
    disableHaptics = false,
    className,
}: SegmentedControlProps<T>) {
    const { selection } = useHaptics();

    return (
        <div
            role="tablist"
            className={cn(
                "flex gap-1 p-1 rounded-zk-xl bg-black/[0.04] dark:bg-white/[0.06]",
                fluid ? "w-full" : "w-fit",
                "overflow-x-auto scrollbar-none",
                className,
            )}
        >
            {options.map((opt) => {
                const active = value === opt.value;
                return (
                    <button
                        key={opt.value}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => {
                            if (!disableHaptics) selection();
                            onChange(opt.value);
                        }}
                        className={cn(
                            "flex items-center justify-center gap-1.5 py-2 px-3.5 rounded-full",
                            "text-zk-caption font-semibold whitespace-nowrap shrink-0",
                            "transition-all duration-200 active:scale-[0.97] zk-focus-ring",
                            fluid && "flex-1",
                            active
                                ? "bg-zk-elevated text-zk-accent shadow-[var(--elevation-sm)]"
                                : "text-zk-tertiary",
                        )}
                    >
                        {opt.icon?.(active)}
                        {opt.label}
                    </button>
                );
            })}
        </div>
    );
}
