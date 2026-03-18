import WebApp from "@twa-dev/sdk";
import {useCallback} from "react";

export function useHaptics() {
    const isAvailable = typeof window !== "undefined" && WebApp.HapticFeedback;

    const impact = useCallback(
        (style: "light" | "medium" | "heavy" | "rigid" | "soft" = "light") => {
            if (isAvailable) {
                WebApp.HapticFeedback.impactOccurred(style);
            }
        },
        [isAvailable]
    );

    const notification = useCallback(
        (type: "error" | "success" | "warning") => {
            if (isAvailable) {
                WebApp.HapticFeedback.notificationOccurred(type);
            }
        },
        [isAvailable]
    );

    const selection = useCallback(() => {
        if (isAvailable) {
            WebApp.HapticFeedback.selectionChanged();
        }
    }, [isAvailable]);

    return {impact, notification, selection};
}