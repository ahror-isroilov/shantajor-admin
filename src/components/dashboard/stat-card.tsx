import { type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: number | string;
  iconColor?: string;
  className?: string;
}

export function StatCard({
  icon,
  label,
  value,
  iconColor = "text-primary-400",
  className,
}: StatCardProps) {
  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <div className={cn("w-8 h-8 flex items-center justify-center mb-3", iconColor)}>
        {icon}
      </div>
      <div className="text-2xl font-semibold text-text-primary tracking-tight">
        {value}
      </div>
      <div className="text-[11px] text-text-tertiary uppercase tracking-wider mt-0.5">
        {label}
      </div>
    </Card>
  );
}
