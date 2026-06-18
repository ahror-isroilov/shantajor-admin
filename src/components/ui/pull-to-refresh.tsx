import { type ReactNode, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import WebApp from "@twa-dev/sdk";
import { useHaptics } from "@/hooks/use-haptics";
import { cn } from "@/lib/utils";

/**
 * Zyrak PullToRefresh (design system §10.10 — pull-to-refresh on all list screens).
 *
 * Wraps a page that scrolls the document and, when the user drags down from the
 * very top, runs `onRefresh` (typically a react-query `refetch`). One shared
 * implementation so every list screen behaves identically.
 *
 * Telegram: while mounted it disables Telegram's vertical swipe-to-close so the
 * downward gesture belongs to the refresh (feature-detected — a no-op in the
 * browser / on older clients). `prefers-reduced-motion` shrinks the elastic
 * travel but still allows the refresh.
 */
const THRESHOLD = 72;
const MAX = 110;

export function PullToRefresh({
    onRefresh,
    children,
}: {
    onRefresh: () => Promise<unknown> | void;
    children: ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const startY = useRef<number | null>(null);
    const armed = useRef(false);
    const [offset, setOffset] = useState(0);
    const [refreshing, setRefreshing] = useState(false);
    const { impact } = useHaptics();

    // Take ownership of the vertical gesture inside Telegram (no-op elsewhere).
    useEffect(() => {
        const tg = WebApp as unknown as {
            disableVerticalSwipes?: () => void;
            enableVerticalSwipes?: () => void;
        };
        try { tg.disableVerticalSwipes?.(); } catch { /* unsupported */ }
        return () => { try { tg.enableVerticalSwipes?.(); } catch { /* unsupported */ } };
    }, []);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const onStart = (e: TouchEvent) => {
            if (refreshing || window.scrollY > 0) return;
            const touch = e.touches[0];
            if (!touch) return;
            startY.current = touch.clientY;
        };
        const onMove = (e: TouchEvent) => {
            const touch = e.touches[0];
            if (startY.current == null || refreshing || !touch) return;
            const dy = touch.clientY - startY.current;
            if (dy <= 0) { startY.current = null; setOffset(0); return; }
            if (window.scrollY > 0) { startY.current = null; setOffset(0); return; }
            e.preventDefault(); // we own the gesture → stop native overscroll
            const resisted = Math.min(dy * (reduce ? 0.3 : 0.5), reduce ? THRESHOLD : MAX);
            setOffset(resisted);
            const nowArmed = resisted >= THRESHOLD;
            if (nowArmed && !armed.current) impact("light");
            armed.current = nowArmed;
        };
        const onEnd = async () => {
            if (startY.current == null) { return; }
            const shouldRefresh = armed.current;
            startY.current = null;
            armed.current = false;
            if (shouldRefresh) {
                setRefreshing(true);
                setOffset(THRESHOLD);
                try { await onRefresh(); } finally { setRefreshing(false); setOffset(0); }
            } else {
                setOffset(0);
            }
        };

        el.addEventListener("touchstart", onStart, { passive: true });
        el.addEventListener("touchmove", onMove, { passive: false });
        el.addEventListener("touchend", onEnd, { passive: true });
        el.addEventListener("touchcancel", onEnd, { passive: true });
        return () => {
            el.removeEventListener("touchstart", onStart);
            el.removeEventListener("touchmove", onMove);
            el.removeEventListener("touchend", onEnd);
            el.removeEventListener("touchcancel", onEnd);
        };
    }, [onRefresh, refreshing, impact]);

    const progress = Math.min(offset / THRESHOLD, 1);
    const settling = offset === 0 || refreshing;

    return (
        <div ref={ref}>
            <div
                className="relative"
                style={{
                    // Inert at rest so it never establishes a containing block that
                    // would break `position: sticky` descendants.
                    transform: offset > 0 ? `translateY(${offset}px)` : undefined,
                    transition: settling ? "transform 0.2s ease-out" : "none",
                }}
            >
                {/* Refresh indicator — rides above the content as it pulls down. */}
                <div
                    className="absolute left-1/2 -translate-x-1/2 -top-11 flex items-center justify-center pointer-events-none"
                    style={{ opacity: progress }}
                    aria-hidden={offset === 0}
                >
                    <div className="w-9 h-9 rounded-full bg-zk-surface border border-zk-border flex items-center justify-center shadow-[var(--elevation-sm)]">
                        <Loader2
                            className={cn("w-4 h-4 text-zk-accent", refreshing && "animate-spin")}
                            style={!refreshing ? { transform: `rotate(${progress * 270}deg)` } : undefined}
                        />
                    </div>
                </div>
                {children}
            </div>
        </div>
    );
}
