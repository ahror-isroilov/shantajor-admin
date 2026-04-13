import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
  backHref?: string;
  className?: string;
}

export function PageHeader({
                             title,
                             description,
                             action,
                             className,
                           }: PageHeaderProps) {
  return (
      <div className={cn("mb-6", className)}>
        {/* Mobile: title on its own line, action below */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <h1 className="text-xl font-semibold tracking-tight text-text-primary font-display">
              {title}
            </h1>
            {description && (
                <p className="text-sm text-text-secondary mt-0.5">{description}</p>
            )}
          </div>
          {action && <div className="shrink-0 flex items-center gap-2">{action}</div>}
        </div>
      </div>
  );
}