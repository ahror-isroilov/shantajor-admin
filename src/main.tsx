import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {App} from "./app";
import "./globals.css";

// Telegram Mini App initialization
declare global {
    interface Window {
        Telegram?: {
            WebApp?: {
                expand: () => void;
                disableVerticalSwipes: () => void;
                ready: () => void;
                isExpanded: boolean;
                setHeaderColor: (color: string) => void;
                setBackgroundColor: (color: string) => void;
                safeAreaInset: { top: number; bottom: number; left: number; right: number };
                contentSafeAreaInset: { top: number; bottom: number; left: number; right: number };
                onEvent: (event: string, cb: () => void) => void;
                offEvent: (event: string, cb: () => void) => void;
                postEvent: (event: string) => void;
            };
        };
    }
}

function applyTgSafeArea() {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    const top = Math.max(
        tg.safeAreaInset?.top ?? 0,
        tg.contentSafeAreaInset?.top ?? 0,
    );
    document.documentElement.style.setProperty("--tg-safe-top", `${top}px`);
}

const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();

    if (typeof tg.disableVerticalSwipes === "function") {
        tg.disableVerticalSwipes();
    }
    if (typeof tg.setHeaderColor === "function") {
        tg.setHeaderColor("#FFF7F0");
    }
    if (typeof tg.setBackgroundColor === "function") {
        tg.setBackgroundColor("#FFF7F0");
    }

    // Apply immediately (may be 0 at this point)
    applyTgSafeArea();

    // Re-apply when Telegram sends the real values
    tg.onEvent("safeAreaChanged", applyTgSafeArea);
    tg.onEvent("contentSafeAreaChanged", applyTgSafeArea);

    try {
        tg.postEvent?.("web_app_request_safe_area");
        tg.postEvent?.("web_app_request_content_safe_area");
    } catch {
        // ignore if not available
    }
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
    <StrictMode>
        <App/>
    </StrictMode>,
);