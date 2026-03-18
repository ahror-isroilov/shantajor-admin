import {type HTMLAttributes, forwardRef} from "react";
import {cn} from "@/lib/utils";
import {useHaptics} from "@/hooks/use-haptics"; // 1. Import haptics hook

interface CardProps extends HTMLAttributes<HTMLDivElement> {
    hoverable?: boolean;
    padding?: "none" | "sm" | "md" | "lg";
}

const paddingStyles = {
    none: "",
    sm: "p-4",
    md: "p-5",
    lg: "p-6",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({className, hoverable = false, padding = "md", children, onClick, ...props}, ref) => {
        const {impact} = useHaptics();

        const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
            if (onClick) {
                impact("light");
                onClick(e);
            }
        };

        return (
            <div
                ref={ref}
                onClick={onClick ? handleClick : undefined}
                className={cn(
                    hoverable ? "glass-card-hover" : "glass-card",
                    onClick && "cursor-pointer active:scale-[0.98] transition-transform duration-200",
                    paddingStyles[padding],
                    "rounded-3xl",
                    className,
                )}
                {...props}
            >
                {children}
            </div>
        );
    },
);

Card.displayName = "Card";

export function CardHeader({
                               className,
                               children,
                               ...props
                           }: HTMLAttributes<HTMLDivElement>) {
    return (
        <div className={cn("mb-4", className)} {...props}>
            {children}
        </div>
    );
}

export function CardTitle({
                              className,
                              children,
                              ...props
                          }: HTMLAttributes<HTMLHeadingElement>) {
    return (
        <h3
            className={cn("text-base font-semibold text-text-primary", className)}
            {...props}
        >
            {children}
        </h3>
    );
}

export function CardDescription({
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