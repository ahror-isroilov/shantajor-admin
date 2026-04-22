import {
    type ReactNode,
    type HTMLAttributes,
    useState,
    useRef,
    useEffect,
    useCallback,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics"; // 1. Import haptics hook

interface DropdownMenuProps {
    trigger: ReactNode;
    children: ReactNode;
    align?: "left" | "right";
}

export function DropdownMenu({
                                 trigger,
                                 children,
                                 align = "right",
                             }: DropdownMenuProps) {
    const [open, setOpen] = useState(false);
    const triggerRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const { impact } = useHaptics(); // 2. Initialize for the trigger button

    const updatePosition = useCallback(() => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        setPosition({
            top: rect.bottom + 6,
            left: align === "right" ? rect.right : rect.left,
        });
    }, [align]);

    const handleClickOutside = useCallback(
        (e: Event) => {
            if (
                triggerRef.current?.contains(e.target as Node) ||
                menuRef.current?.contains(e.target as Node)
            ) {
                return;
            }
            setOpen(false);
        },
        [],
    );

    useEffect(() => {
        if (open) {
            updatePosition();
            document.addEventListener("mousedown", handleClickOutside);
            document.addEventListener("touchstart", handleClickOutside);
            window.addEventListener("scroll", () => setOpen(false), { passive: true, capture: true });
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
            window.removeEventListener("scroll", () => setOpen(false), { capture: true });
        };
    }, [open, handleClickOutside, updatePosition]);

    return (
        <div ref={triggerRef} className="relative inline-flex">
            <div
                onClick={() => {
                    // 3. Medium impact when popping open the menu
                    impact("medium");
                    setOpen((prev) => !prev);
                }}
            >
                {trigger}
            </div>
            {open &&
                createPortal(
                    <div
                        ref={menuRef}
                        className={cn(
                            "fixed z-[9999] min-w-[160px]",
                            "bg-white dark:bg-[#1A1A1E] border border-black/[0.06] dark:border-white/[0.08]",
                            "rounded-3xl shadow-[var(--shadow-float)]",
                            "py-1",
                            "animate-dropdown",
                            align === "right" ? "origin-top-right" : "origin-top-left"
                        )}
                        style={{
                            top: position.top,
                            ...(align === "right"
                                ? { right: window.innerWidth - position.left }
                                : { left: position.left }),
                        }}
                        onClick={() => setOpen(false)}
                    >
                        {children}
                    </div>,
                    document.body,
                )}
        </div>
    );
}

export function DropdownMenuItem({
                                     className,
                                     children,
                                     destructive = false,
                                     onClick,
                                     ...props
                                 }: HTMLAttributes<HTMLButtonElement> & { destructive?: boolean }) {
    const { impact } = useHaptics(); // 4. Initialize for the menu items

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (destructive) {
            impact("heavy");
        } else {
            impact("light");
        }
        onClick?.(e);
    };

    return (
        <button
            onClick={handleClick}
            className={cn(
                "w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors",
                destructive
                    ? "text-danger hover:bg-danger/5 dark:hover:bg-danger/10"
                    : "text-text-primary hover:bg-black/5 dark:hover:bg-white/6",
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export function DropdownMenuSeparator() {
    return <div className="my-1 border-t border-border-subtle" />;
}