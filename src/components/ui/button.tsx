import {type ButtonHTMLAttributes, forwardRef} from "react";
import {Loader2} from "lucide-react";
import {cn} from "@/lib/utils";
import {useHaptics} from "@/hooks/use-haptics"; // Imported your haptics hook

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    disableHaptics?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
    primary:
        "bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700 shadow-sm shadow-primary-500/25",
    secondary:
        "bg-primary-50 dark:bg-primary-500/15 text-primary-700 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-500/25 active:bg-primary-200",
    ghost:
        "text-text-secondary hover:bg-black/5 dark:hover:bg-white/6 active:bg-black/10 dark:active:bg-white/10",
    danger:
        "bg-danger/10 dark:bg-danger/15 text-danger hover:bg-danger/20 dark:hover:bg-danger/25 active:bg-danger/30",
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: "px-3.5 py-1.5 text-xs gap-1.5",
    md: "px-5 py-2 text-sm gap-2",
    lg: "px-6 py-2.5 text-sm gap-2",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    (
        {
            className,
            variant = "primary",
            size = "md",
            loading = false,
            disabled,
            disableHaptics = false,
            children,
            onClick,
            ...props
        },
        ref,
    ) => {
        const haptics = useHaptics();

        const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
            if (!disabled && !loading && !disableHaptics) {
                switch (variant) {
                    case "danger":
                        haptics.impact("heavy");
                        break;
                    case "primary":
                        haptics.impact("medium");
                        break;
                    case "secondary":
                        haptics.impact("light");
                        break;
                    case "ghost":
                        haptics.impact("soft");
                        break;
                }
            }
            onClick?.(e);
        };

        return (
            <button
                ref={ref}
                disabled={disabled || loading}
                onClick={handleClick}
                className={cn(
                    "inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap",
                    "transition-all duration-200",
                    "focus-ring",
                    "disabled:opacity-50 disabled:pointer-events-none",
                    variantStyles[variant],
                    sizeStyles[size],
                    className,
                )}
                {...props}
            >
                {loading && <Loader2 className="w-4 h-4 animate-spin"/>}
                {children}
            </button>
        );
    },
);

Button.displayName = "Button";