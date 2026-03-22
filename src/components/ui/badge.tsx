import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type BadgeVariant =
    | "default"
    | "success"
    | "warning"
    | "danger"
    | "info"
    | "neutral"
    | "primary";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-black/5 dark:bg-white/8 text-text-secondary",
  success: "bg-success-light dark:bg-success/15 text-green-700 dark:text-green-400",
  warning: "bg-warning-light dark:bg-warning/15 text-yellow-700 dark:text-yellow-400",
  danger: "bg-danger-light dark:bg-danger/15 text-red-700 dark:text-red-400",
  info: "bg-info-light dark:bg-info/15 text-blue-700 dark:text-blue-400",
  neutral: "bg-black/5 dark:bg-white/8 text-text-tertiary",
  primary: "bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-400",
};

const dotColors: Record<BadgeVariant, string> = {
  default: "bg-text-tertiary",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  neutral: "bg-text-tertiary",
  primary: "bg-primary-500",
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
              "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium",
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