import { type InputHTMLAttributes, type ReactNode, forwardRef } from "react";
import { cn } from "@/lib/utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    iconLeft?: ReactNode;
    iconRight?: ReactNode;
    onIconRightClick?: () => void;
    /** Accessible label for the icon-right toggle button (e.g. show/hide password). */
    iconRightLabel?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className, label, error, hint, iconLeft, iconRight, onIconRightClick, iconRightLabel, id, ...props }, ref) => {
        const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

        return (
            <div className="space-y-1.5">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-xs text-text-tertiary px-1"
                    >
                        {label}
                    </label>
                )}
                <div className="relative">
                    {iconLeft && (
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary">
                            {iconLeft}
                        </div>
                    )}
                    <input
                        ref={ref}
                        id={inputId}
                        className={cn(
                            "w-full rounded-2xl border bg-white/50 dark:bg-white/5 text-sm text-text-primary transition-colors",
                            "placeholder:text-text-tertiary",
                            "focus-ring focus:border-primary-300",
                            iconLeft ? "pl-10" : "pl-4",
                            iconRight ? "pr-10" : "pr-4",
                            "py-2.5",
                            error
                                ? "border-danger/50 focus:border-danger"
                                : "border-border-subtle",
                            className,
                        )}
                        {...props}
                    />
                    {iconRight && onIconRightClick && (
                        <button
                            type="button"
                            onClick={onIconRightClick}
                            aria-label={iconRightLabel}
                            className="absolute right-0 top-0 bottom-0 w-10 flex items-center justify-center text-text-tertiary hover:text-text-secondary transition-colors zk-focus-ring"
                        >
                            {iconRight}
                        </button>
                    )}
                    {iconRight && !onIconRightClick && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary">
                            {iconRight}
                        </div>
                    )}
                </div>
                {error && <p className="text-xs text-danger">{error}</p>}
                {hint && !error && (
                    <p className="text-xs text-text-tertiary px-1">{hint}</p>
                )}
            </div>
        );
    },
);

Input.displayName = "Input";

interface TextareaProps
    extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
    ({ className, label, error, hint, id, ...props }, ref) => {
        const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

        return (
            <div className="space-y-1.5">
                {label && (
                    <label
                        htmlFor={inputId}
                        className="block text-xs font-small text-small text-text-tertiary px-1"
                    >
                        {label}
                    </label>
                )}
                <textarea
                    ref={ref}
                    id={inputId}
                    className={cn(
                        "w-full rounded-2xl border bg-white/50 dark:bg-white/5 px-4 py-2.5 text-sm text-text-primary transition-colors",
                        "placeholder:text-text-tertiary",
                        "focus-ring focus:border-primary-300",
                        "resize-y min-h-[80px]",
                        error
                            ? "border-danger/50 focus:border-danger"
                            : "border-border-subtle",
                        className,
                    )}
                    {...props}
                />
                {error && <p className="text-xs text-danger">{error}</p>}
                {hint && !error && (
                    <p className="text-xs text-text-tertiary">{hint}</p>
                )}
            </div>
        );
    },
);

Textarea.displayName = "Textarea";