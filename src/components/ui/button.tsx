import {type ButtonHTMLAttributes, forwardRef} from "react";
import {Loader2} from "lucide-react";
import {cn} from "@/lib/utils";
import {useHaptics} from "@/hooks/use-haptics";

/**
 * Zyrak Button — the only four button types (design system §5).
 *   primary     — filled accent, white text. The one primary action per screen.
 *   secondary   — accent-tint background, accent text.
 *   ghost       — transparent, secondary text, hairline border.
 *   danger      — danger text on danger-tint (O'chirish, Chiqish, …).
 * One shape only (pill) so we never ship two button shapes.
 */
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
        "bg-zk-accent text-zk-on-accent hover:bg-zk-accent-500 active:bg-zk-accent-500",
    secondary:
        "bg-zk-accent-tint text-zk-accent hover:bg-zk-accent-tint-strong active:bg-zk-accent-tint-strong",
    ghost:
        "bg-transparent border border-zk-border text-zk-secondary hover:bg-zk-accent-tint hover:text-zk hover:border-zk-border-strong active:bg-zk-accent-tint",
    danger:
        "bg-zk-danger-tint text-zk-danger hover:brightness-110 active:brightness-95",
};

const sizeStyles: Record<ButtonSize, string> = {
    sm: "h-9 px-4 text-zk-caption gap-1.5",
    md: "h-11 px-5 text-zk-body-md gap-2",
    lg: "h-14 px-6 text-zk-body gap-2",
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
                    "inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap select-none",
                    "transition-all duration-150 ease-out active:scale-[0.97]",
                    "zk-focus-ring",
                    "disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100",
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
