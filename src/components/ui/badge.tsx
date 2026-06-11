import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Zyrak Badge / chip (design system §5).
 *   Status  → semantic tint + leading dot (● Faol, ● E'tibor kerak).
 *   Category/meta → neutral tint, no dot.
 * Never mix languages in one chip; max two chips per card.
 */
type BadgeVariant =
    | "default"   // neutral category chip
    | "neutral"   // alias of default (kept for back-compat)
    | "success"
    | "warning"
    | "danger"
    | "info"      // uses the accent
    | "primary";  // accent

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-black/[0.05] dark:bg-white/[0.08] text-zk-secondary",
  neutral: "bg-black/[0.05] dark:bg-white/[0.08] text-zk-secondary",
  success: "bg-zk-success-tint text-zk-success",
  warning: "bg-zk-warning-tint text-zk-warning",
  danger: "bg-zk-danger-tint text-zk-danger",
  info: "bg-zk-accent-tint text-zk-accent",
  primary: "bg-zk-accent-tint text-zk-accent",
};

const dotColors: Record<BadgeVariant, string> = {
  default: "bg-zk-tertiary",
  neutral: "bg-zk-tertiary",
  success: "bg-zk-success",
  warning: "bg-zk-warning",
  danger: "bg-zk-danger",
  info: "bg-zk-accent",
  primary: "bg-zk-accent",
};

export function Badge({
                        className,
                        variant = "default",
                        dot = false,
                        children,
                        ...props
                      }: BadgeProps) {
  return (
      <span
          className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-zk-caption font-medium leading-none",
              variantStyles[variant],
              className,
          )}
          {...props}
      >
      {dot && (
          <span
              className={cn("w-1.5 h-1.5 rounded-full shrink-0", dotColors[variant])}
          />
      )}
        {children}
    </span>
  );
}
