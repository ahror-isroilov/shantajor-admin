import { useState, useRef, useEffect } from "react";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface HintChipProps {
    text: string;
    className?: string;
}

export function HintChip({ text, className }: HintChipProps) {
    const [open, setOpen] = useState(false);
    const ref = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (!open) return;
        function handler(e: MouseEvent | TouchEvent) {
            if (ref.current && !ref.current.contains(e.target as Node)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handler);
        document.addEventListener("touchstart", handler);
        return () => {
            document.removeEventListener("mousedown", handler);
            document.removeEventListener("touchstart", handler);
        };
    }, [open]);

    return (
        <span className={cn("hidden lg:inline-flex", className)}>
            <span ref={ref} className="relative inline-flex">
                <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
                    onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                            e.stopPropagation();
                            setOpen((v) => !v);
                        }
                    }}
                    className="w-5 h-5 rounded-full flex items-center justify-center text-text-tertiary hover:text-text-secondary hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                    aria-label="Help"
                >
                    <HelpCircle className="w-3.5 h-3.5" />
                </span>

                {open && (
                    <span className="absolute z-50 left-6 top-0 w-64 rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.10] shadow-lg shadow-black/10 px-3 py-2.5 animate-dropdown">
                        <p className="text-xs text-text-secondary leading-relaxed">{text}</p>
                    </span>
                )}
            </span>
        </span>
    );
}