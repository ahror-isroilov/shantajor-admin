import {type HTMLAttributes, forwardRef} from "react";
import {cn} from "@/lib/utils";

/**
 * Zyrak Card (design system §5).
 * Surface `--bg-surface`, one card radius (lg / 18px), hairline border, 16 pad.
 * Depth comes from the surface step + border, not heavy shadow (esp. on dark).
 * Nested content should sit on `--bg-elevated` (use `bg-zk-elevated`).
 */
interface CardProps extends HTMLAttributes<HTMLDivElement> {
    hoverable?: boolean;
    padding?: "none" | "sm" | "md" | "lg";
}

const paddingStyles = {
    none: "",
    sm: "p-3",
    md: "p-4",
    lg: "p-5",
};

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({className, hoverable = false, padding = "md", children, onClick, ...props}, ref) => {
        return (
            <div
                ref={ref}
                onClick={onClick}
                className={cn(
                    "zk-card",
                    hoverable &&
                        "transition-colors duration-150 ease-out hover:border-zk-border-strong",
                    onClick &&
                        "cursor-pointer transition-transform duration-150 ease-out active:scale-[0.99]",
                    paddingStyles[padding],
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
        <div className={cn("mb-3", className)} {...props}>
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
            className={cn("text-zk-h2 text-zk", className)}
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
            className={cn("text-zk-caption text-zk-secondary mt-0.5", className)}
            {...props}
        >
            {children}
        </p>
    );
}
