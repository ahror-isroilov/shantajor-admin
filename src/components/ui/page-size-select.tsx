import { cn } from "@/lib/utils";

interface PageSizeSelectProps {
    value: number;
    onChange: (size: number) => void;
    className?: string;
}

const sizes = [10, 20, 50, 100];

export function PageSizeSelect({ value, onChange, className }: PageSizeSelectProps) {
    return (
        <div className={cn("flex items-center gap-2", className)}>
            <span className="text-xs text-text-tertiary">Show</span>
            <select
                value={value}
                onChange={(e) => onChange(Number(e.target.value))}
                className="appearance-none rounded-lg border border-border-subtle bg-white/50 dark:bg-white/[0.06] px-2 py-1 text-xs font-medium text-text-secondary focus-ring focus:border-primary-300 cursor-pointer"
            >
                {sizes.map((s) => (
                    <option key={s} value={s}>
                        {s}
                    </option>
                ))}
            </select>
        </div>
    );
}