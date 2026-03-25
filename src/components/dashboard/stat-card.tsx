import { type ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
    icon: ReactNode;
    label: string;
    value: number | string;
    iconColor?: string;
    className?: string;
    loading?: boolean;
    onClick?: () => void;
}

export function StatCard({
                             icon,
                             label,
                             value,
                             iconColor = "text-primary-400",
                             className,
                             loading = false,
                             onClick,
                         }: StatCardProps) {
    return (
        <Card className={cn("relative overflow-hidden", className)} onClick={onClick}>
            <div className={cn("w-8 h-8 flex items-center justify-center mb-3", iconColor)}>
                {icon}
            </div>
            {loading ? (
                <div className="h-8 w-14 rounded-lg bg-black/[0.06] dark:bg-white/[0.08] animate-pulse mb-1" />
            ) : (
                <div className="text-2xl font-semibold text-text-primary tracking-tight">
                    {value}
                </div>
            )}
            <div className="text-[11px] text-text-tertiary uppercase tracking-wider mt-0.5">
                {label}
            </div>
        </Card>
    );
}