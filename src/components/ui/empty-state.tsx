import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

/**
 * Zyrak EmptyState (design system §5, §10.5).
 * Centered accent-tint icon square → H2 title → caption → optional action.
 * Use for true-empty sections so a fresh account reads "ready to start",
 * never "0.0% / broken".
 */
interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({
                             icon,
                             title,
                             description,
                             action,
                             className,
                           }: EmptyStateProps) {
  return (
      <div
          className={cn(
              "flex flex-col items-center justify-center py-16 px-6 text-center",
              className,
          )}
      >
        <div className="w-14 h-14 rounded-zk-md bg-zk-accent-tint flex items-center justify-center text-zk-accent mb-4">
          {icon}
        </div>
        <h3 className="text-zk-h2 text-zk mb-1.5">{title}</h3>
        <p className="text-zk-caption text-zk-secondary max-w-xs leading-relaxed">
          {description}
        </p>
        {action && (
            <Button
                variant="primary"
                size="md"
                className="mt-5"
                onClick={action.onClick}
            >
              {action.label}
            </Button>
        )}
      </div>
  );
}
