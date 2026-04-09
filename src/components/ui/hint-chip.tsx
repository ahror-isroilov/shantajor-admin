import { useState, useRef, useEffect, useCallback } from "react";
import { HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface HintChipProps {
    text: string;
    className?: string;
}

export function HintChip({ text, className }: HintChipProps) {
    const [open, setOpen] = useState(false);
    const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
    const triggerRef = useRef<HTMLSpanElement>(null);
    const popoverRef = useRef<HTMLDivElement>(null);

    const POPOVER_W = 256;
    const MARGIN = 12;

    const calcPos = useCallback(() => {
        const el = triggerRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;

        // Preferred: right of trigger
        let left = rect.right + 6;
        let top = rect.top;

        // If it overflows right, try left of trigger
        if (left + POPOVER_W + MARGIN > vw) {
            left = rect.left - POPOVER_W - 6;
        }

        // If still overflows (narrow screen), centre on viewport
        if (left < MARGIN) {
            left = MARGIN;
        }
        // Hard clamp right
        if (left + POPOVER_W > vw - MARGIN) {
            left = vw - MARGIN - POPOVER_W;
        }

        // Vertical: prefer align top of trigger, clamp to viewport
        const popH = popoverRef.current?.offsetHeight ?? 80;
        if (top + popH > vh - MARGIN) {
            top = vh - MARGIN - popH;
        }
        if (top < MARGIN) top = MARGIN;

        setPos({ top, left });
    }, []);

    useEffect(() => {
        if (!open) { setPos(null); return; }
        // Small defer so popoverRef is mounted
        requestAnimationFrame(calcPos);
        window.addEventListener("resize", calcPos);
        window.addEventListener("scroll", calcPos, true);
        return () => {
            window.removeEventListener("resize", calcPos);
            window.removeEventListener("scroll", calcPos, true);
        };
    }, [open, calcPos]);

    useEffect(() => {
        if (!open) return;
        function handler(e: MouseEvent | TouchEvent) {
            const t = e.target as Node;
            if (
                triggerRef.current?.contains(t) ||
                popoverRef.current?.contains(t)
            ) return;
            setOpen(false);
        }
        document.addEventListener("mousedown", handler);
        document.addEventListener("touchstart", handler);
        return () => {
            document.removeEventListener("mousedown", handler);
            document.removeEventListener("touchstart", handler);
        };
    }, [open]);

    return (
        <span className={cn("relative inline-flex", className)}>
            <span
                ref={triggerRef}
                role="button"
                tabIndex={0}
                onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.stopPropagation(); setOpen((v) => !v); } }}
                className="w-5 h-5 rounded-full flex items-center justify-center text-text-tertiary hover:text-text-secondary hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
                aria-label="Help"
            >
                <HelpCircle className="w-3.5 h-3.5" />
            </span>

            {open && (
                <div
                    ref={popoverRef}
                    className="fixed z-[9999] animate-in"
                    style={{
                        top: pos ? pos.top : -9999,
                        left: pos ? pos.left : -9999,
                        width: POPOVER_W,
                    }}
                >
                    <div className="rounded-2xl bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.10] shadow-lg shadow-black/10 px-3 py-2.5">
                        <p className="text-xs text-text-secondary leading-relaxed">{text}</p>
                    </div>
                </div>
            )}
        </span>
    );
}