import { useState } from "react";

/**
 * Tab transition hook — determines enter direction based on which tab was
 * previously active. Works alongside the existing nav_dir system used by
 * drill-down pages (account, plans, etc.).
 *
 * @param myIndex  The 0-based position of this tab in the nav order.
 * @returns        The CSS class to apply to the page's root element.
 */
export function useTabTransition(myIndex: number): string {
    const [enterClass] = useState<string>(() => {
        const navDir = sessionStorage.getItem("nav_dir");
        if (navDir) {
            sessionStorage.removeItem("nav_dir");
            return navDir === "back" ? "animate-slide-in-left" : "animate-slide-in-right";
        }

        const raw = sessionStorage.getItem("tab_from_index");
        if (raw !== null) {
            sessionStorage.removeItem("tab_from_index");
            const fromIndex = parseInt(raw, 10);
            if (!isNaN(fromIndex) && fromIndex !== myIndex) {
                return fromIndex < myIndex
                    ? "animate-slide-in-right"
                    : "animate-slide-in-left";
            }
        }

        return "animate-in";
    });

    return enterClass;
}