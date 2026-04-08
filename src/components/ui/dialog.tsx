import {
    type ReactNode,
    type HTMLAttributes,
    useEffect,
    useCallback,
    useRef,
} from "react";
import type React from "react";
import {createPortal} from "react-dom";
import {X} from "lucide-react";
import {cn} from "@/lib/utils";

interface DialogProps {
    open: boolean;
    onClose: () => void;
    children: ReactNode;
    panelClassName?: string;
}

export function Dialog({open, onClose, children, panelClassName}: DialogProps) {
    const overlayRef = useRef<HTMLDivElement>(null);

    const handleKeyDown = useCallback(
        (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        },
        [onClose],
    );

    useEffect(() => {
        if (!open) return;

        document.addEventListener("keydown", handleKeyDown);

        // Lock scroll — store current position and freeze body
        const scrollY = window.scrollY;
        document.body.style.overflow = "hidden";
        document.body.style.position = "fixed";
        document.body.style.top = `-${scrollY}px`;
        document.body.style.width = "100%";

        // Block touchmove on document to prevent background scroll in Telegram WebView
        const preventTouch = (e: TouchEvent) => {
            const panel = document.querySelector("[role='dialog']");
            if (panel?.contains(e.target as Node)) return;
            e.preventDefault();
        };
        document.addEventListener("touchmove", preventTouch, { passive: false });

        // When keyboard opens, Telegram may scroll window — snap it back immediately
        const preventWindowScroll = () => {
            window.scrollTo({ top: scrollY, behavior: "instant" as ScrollBehavior });
        };
        window.addEventListener("scroll", preventWindowScroll, { passive: true });

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.removeEventListener("touchmove", preventTouch);
            window.removeEventListener("scroll", preventWindowScroll);

            document.body.style.overflow = "";
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.width = "";
            window.scrollTo(0, scrollY);
        };
    }, [open, handleKeyDown]);

    if (!open) return null;

    return createPortal(
        <div
            ref={overlayRef}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/50 animate-[opacity_0.25s_ease-out]"
            style={{ touchAction: "none", overscrollBehavior: "contain" } as React.CSSProperties}
            onClick={(e) => {
                if (e.target === overlayRef.current) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                className={cn(
                    "w-full sm:max-w-md",
                    "bg-white dark:bg-[#1A1A1E] border border-black/[0.06] dark:border-white/[0.08]",
                    "rounded-t-4xl sm:rounded-4xl shadow-[var(--shadow-float)]",
                    "max-h-[85dvh] overflow-y-auto",
                    panelClassName ?? "animate-in",
                )}
            >
                {children}
            </div>
        </div>,
        document.body,
    );
}

export function DialogHeader({
                                 className,
                                 children,
                                 onClose,
                                 ...props
                             }: HTMLAttributes<HTMLDivElement> & { onClose?: () => void }) {
    return (
        <div
            className={cn(
                "flex items-center justify-between px-6 pt-6 pb-2",
                className,
            )}
            {...props}
        >
            <div>{children}</div>
            {onClose && (
                <button
                    onClick={onClose}
                    className="hidden sm:block p-1.5 rounded-full hover:bg-black/5 text-text-tertiary hover:text-text-primary transition-colors focus-ring"
                >
                    <X className="w-4 h-4"/>
                </button>
            )}
        </div>
    );
}

export function DialogTitle({
                                className,
                                children,
                                ...props
                            }: HTMLAttributes<HTMLHeadingElement>) {
    return (
        <h2
            className={cn("text-lg font-semibold text-text-primary", className)}
            {...props}
        >
            {children}
        </h2>
    );
}

export function DialogDescription({
                                      className,
                                      children,
                                      ...props
                                  }: HTMLAttributes<HTMLParagraphElement>) {
    return (
        <p
            className={cn("text-sm text-text-secondary mt-0.5", className)}
            {...props}
        >
            {children}
        </p>
    );
}

export function DialogBody({
                               className,
                               children,
                               ...props
                           }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn("px-6 py-4", className)} {...props}>
            {children}
        </div>
    );
}

export function DialogFooter({
                                 className,
                                 children,
                                 ...props
                             }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={cn(
                "flex items-center justify-end gap-2 px-6 pb-6 pt-2 min-w-0",
                className,
            )}
            {...props}
        >
            {children}
        </div>
    );
}