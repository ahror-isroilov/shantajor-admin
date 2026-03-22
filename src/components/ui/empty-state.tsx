import { type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "./button";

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
        <div className="w-14 h-14 rounded-2xl bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center text-primary-400 dark:text-primary-400 mb-4">
          {icon}
        </div>
        <h3 className="text-base font-semibold text-text-primary mb-1">
          {title}
        </h3>
        <p className="text-sm text-text-secondary max-w-xs">{description}</p>
        {action && (
            <Button
                variant="secondary"
                size="sm"
                className="mt-5"
                onClick={action.onClick}
            >
              {action.label}
            </Button>
        )}
      </div>
  );
}