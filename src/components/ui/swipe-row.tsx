import { type ReactNode, useRef, useState } from "react";
import { TrashBinMinimalistic } from "@solar-icons/react";
import { cn } from "@/lib/utils";

/**
 * Zyrak SwipeRow (design system §10.6 touch-target safety).
 * The whole row taps to open the safe primary action (`onTap`); DELETE lives off
 * the row surface — revealed by a horizontal swipe (touch) or a hover affordance
 * (pointer/desktop). Tapping delete calls `onRequestDelete`; the parent is
 * expected to confirm via a sheet before the destructive mutation fires (§10.3),
 * so a swipe never deletes on first tap.
 */
const DELETE_WIDTH = 92; // px revealed

interface SwipeRowProps {
  children: ReactNode;
  /** Safe primary action — fired on a clean tap (not after a drag). */
  onTap?: () => void;
  /** User asked to delete — parent should open a confirmation sheet. */
  onRequestDelete: () => void;
  deleteLabel: string;
  className?: string;
  /** Disable interaction (e.g. while a mutation is pending). */
  disabled?: boolean;
}

export function SwipeRow({
  children,
  onTap,
  onRequestDelete,
  deleteLabel,
  className,
  disabled,
}: SwipeRowProps) {
  const [offset, setOffset] = useState(0); // 0 (closed) .. -DELETE_WIDTH (open)
  const [dragging, setDragging] = useState(false);
  const baseRef = useRef(0);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const movedRef = useRef(false);
  const activeRef = useRef(false);

  const open = offset <= -DELETE_WIDTH + 1;
  const close = () => setOffset(0);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (disabled) return;
    if (e.pointerType === "mouse") return; // desktop uses the hover affordance
    startRef.current = { x: e.clientX, y: e.clientY };
    baseRef.current = offset;
    movedRef.current = false;
    activeRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!startRef.current) return;
    const dx = e.clientX - startRef.current.x;
    const dy = e.clientY - startRef.current.y;

    if (!activeRef.current) {
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
        activeRef.current = true;
        movedRef.current = true;
        setDragging(true);
        (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
      } else if (Math.abs(dy) > 10) {
        startRef.current = null; // vertical scroll — let the list handle it
        return;
      } else {
        return;
      }
    }

    const next = Math.max(-DELETE_WIDTH, Math.min(0, baseRef.current + dx));
    setOffset(next);
  };

  const handlePointerEnd = () => {
    if (activeRef.current) {
      setOffset((o) => (o < -DELETE_WIDTH / 2 ? -DELETE_WIDTH : 0));
    }
    startRef.current = null;
    activeRef.current = false;
    setDragging(false);
  };

  const handleClick = () => {
    if (movedRef.current) {
      movedRef.current = false;
      return; // swallow the click that ends a drag
    }
    if (open) {
      close();
      return;
    }
    if (!disabled) onTap?.();
  };

  return (
    <div className={cn("relative overflow-hidden", className)}>
      {/* Delete affordance — sits behind, revealed as the surface slides left */}
      <div className="absolute inset-y-0 right-0 flex">
        <button
          type="button"
          tabIndex={open ? 0 : -1}
          aria-hidden={!open}
          onClick={() => {
            onRequestDelete();
            close();
          }}
          style={{ width: DELETE_WIDTH }}
          className="flex flex-col items-center justify-center gap-0.5 bg-zk-danger text-white text-[11px] font-semibold active:brightness-95"
        >
          <TrashBinMinimalistic size={18} weight="BoldDuotone" />
          {deleteLabel}
        </button>
      </div>

      {/* Front surface — tappable, draggable */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onClick={handleClick}
        style={{
          transform: `translateX(${offset}px)`,
          touchAction: "pan-y",
        }}
        className={cn(
          "group relative bg-zk-surface",
          !dragging && "transition-transform duration-200 ease-out",
          !disabled && "cursor-pointer",
        )}
      >
        {children}

        {/* Desktop / pointer hover affordance — fades in, opens the same confirm */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!disabled) onRequestDelete();
          }}
          aria-label={deleteLabel}
          className="hidden lg:flex absolute top-1/2 right-3 -translate-y-1/2 w-9 h-9 items-center justify-center rounded-full text-zk-tertiary opacity-0 group-hover:opacity-100 hover:text-zk-danger hover:bg-zk-danger-tint transition-all duration-150 zk-focus-ring"
        >
          <TrashBinMinimalistic size={16} />
        </button>
      </div>
    </div>
  );
}
