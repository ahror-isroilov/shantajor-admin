import { type ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Zyrak FilterChip (design system §5 chips, §10.3 navigation).
 * A horizontally-scrollable filter pill with an optional count.
 *   selected → accent-tint background + accent text (the §2 single-accent rule).
 *   unselected → neutral tint, secondary text.
 * Use inside a scroll row for category/segment filters. Never give each chip its
 * own decorative color — selection is the only color signal.
 */
interface FilterChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean;
  /** Trailing count pill (chip-with-count pattern). Omit to hide. */
  count?: number;
  /** Render a dot/spinner placeholder instead of the number while counts load. */
  countLoading?: boolean;
}

export const FilterChip = forwardRef<HTMLButtonElement, FilterChipProps>(
  ({ className, selected = false, count, countLoading = false, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        type="button"
        aria-pressed={selected}
        className={cn(
          "inline-flex items-center gap-1.5 shrink-0 h-9 px-3.5 rounded-full whitespace-nowrap select-none",
          "text-zk-caption font-semibold transition-all duration-200 ease-out zk-focus-ring active:scale-[0.97]",
          selected
            ? "bg-zk-accent-tint text-zk-accent"
            : "bg-black/[0.04] dark:bg-white/[0.06] text-zk-secondary hover:bg-black/[0.06] dark:hover:bg-white/[0.09]",
          className,
        )}
        {...props}
      >
        <span>{children}</span>
        {count !== undefined && (
          <span
            className={cn(
              "inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-bold leading-none zk-tnum",
              selected
                ? "bg-zk-accent text-zk-on-accent"
                : "bg-black/[0.07] dark:bg-white/[0.10] text-zk-tertiary",
            )}
          >
            {countLoading ? "·" : count}
          </span>
        )}
      </button>
    );
  },
);

FilterChip.displayName = "FilterChip";
