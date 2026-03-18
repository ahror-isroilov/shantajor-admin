import {
    type ReactNode,
    type HTMLAttributes,
    useState,
    useRef,
    useEffect,
    useCallback,
} from "react";
import {createPortal} from "react-dom";
import {cn} from "@/lib/utils";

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
    const [position, setPosition] = useState({top: 0, left: 0});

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
            window.addEventListener("scroll", () => setOpen(false), {passive: true, capture: true});
        }
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("touchstart", handleClickOutside);
            window.removeEventListener("scroll", () => setOpen(false), {capture: true});
        };
    }, [open, handleClickOutside, updatePosition]);

    return (
        <div ref={triggerRef} className="relative inline-flex">
            <div onClick={() => setOpen((prev) => !prev)}>{trigger}</div>
            {open &&
                createPortal(
                    <div
                        ref={menuRef}
                        className={cn(
                            "fixed z-[9999] min-w-[160px]",
                            "bg-white border border-black/[0.06]",
                            "rounded-3xl shadow-[var(--shadow-float)]",
                            "py-1",
                            "animate-pop",
                            align === "right" ? "origin-top-right" : "origin-top-left" // Anchors the animation growth
                        )}
                        style={{
                            top: position.top,
                            ...(align === "right"
                                ? {right: window.innerWidth - position.left}
                                : {left: position.left}),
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
                                     ...props
                                 }: HTMLAttributes<HTMLButtonElement> & { destructive?: boolean }) {
    return (
        <button
            className={cn(
                "w-full flex items-center gap-2 px-3 py-2 text-sm text-left transition-colors",
                destructive
                    ? "text-danger hover:bg-danger/5"
                    : "text-text-primary hover:bg-black/5",
                className,
            )}
            {...props}
        >
            {children}
        </button>
    );
}

export function DropdownMenuSeparator() {
    return <div className="my-1 border-t border-border-subtle"/>;
}
