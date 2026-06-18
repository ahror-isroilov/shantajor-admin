import { useEffect } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import WebApp from "@twa-dev/sdk";

// Routes reachable from bottom nav — back button should be hidden here.
const TOP_LEVEL_ROUTES = new Set(["/", "/groups", "/groups/", "/bots", "/bots/", "/media", "/users", "/profile", "/profile/"]);

/**
 * Shows the Telegram native back button on sub-pages and hides it on top-level
 * navigation destinations. Pressing it calls router.history.back().
 *
 * Only active inside Telegram Mini App (no-ops in browser).
 */
export function useTelegramBackButton() {
    const router = useRouter();
    const pathname = useRouterState({ select: (s) => s.location.pathname });

    useEffect(() => {
        if (!WebApp.initData) return;

        if (TOP_LEVEL_ROUTES.has(pathname)) {
            WebApp.BackButton.hide();
            return;
        }

        WebApp.BackButton.show();

        const handleBack = () => {
            router.history.back();
        };

        WebApp.BackButton.onClick(handleBack);

        return () => {
            WebApp.BackButton.offClick(handleBack);
        };
    }, [pathname, router]);

    // Ensure button is hidden when the layout unmounts (e.g. logout)
    useEffect(() => {
        return () => {
            if (WebApp.initData) {
                WebApp.BackButton.hide();
            }
        };
    }, []);
}
