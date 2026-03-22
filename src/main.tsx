import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import "./globals.css";

// Telegram Mini App type declarations
declare global {
    interface Window {
        Telegram?: {
            WebApp?: {
                expand: () => void;
                ready: () => void;
                isExpanded: boolean;
                disableVerticalSwipes?: () => void;
                setHeaderColor?: (color: string) => void;
                setBackgroundColor?: (color: string) => void;
                safeAreaInset?: { top: number; bottom: number; left: number; right: number };
                contentSafeAreaInset?: { top: number; bottom: number; left: number; right: number };
                onEvent?: (event: string, cb: () => void) => void;
            };
        };
        // Desktop and mobile Telegram native bridge
        TelegramWebviewProxy?: {
            postEvent: (eventType: string, eventData?: string) => void;
        };
    }
}

/** Send a method call to the Telegram native app (mobile/desktop). */
function tgPostEvent(eventType: string, eventData?: Record<string, unknown>) {
    const data = eventData ? JSON.stringify(eventData) : "";
    if (window.TelegramWebviewProxy) {
        // Mobile / Desktop: use native bridge
        window.TelegramWebviewProxy.postEvent(eventType, data);
    } else if (window.parent !== window) {
        // Web version: use postMessage to parent iframe
        window.parent.postMessage(
            JSON.stringify({ eventType, eventData }),
            "https://web.telegram.org",
        );
    }
}

function applyTgSafeArea() {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;
    const top = (tg.safeAreaInset?.top ?? 0) + (tg.contentSafeAreaInset?.top ?? 0);
    document.documentElement.style.setProperty("--tg-safe-top", `${top}px`);
}

const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.disableVerticalSwipes?.();

    // Read stored theme before React mounts so overscroll color is correct immediately
    const storedTheme = (() => {
        try { return localStorage.getItem("shantajor_theme") ?? "system"; } catch { return "system"; }
    })();
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = storedTheme === "dark" || (storedTheme === "system" && prefersDark);
    const bgColor = isDark ? "#111113" : "#FFF7F0";
    tg.setHeaderColor?.(bgColor);
    tg.setBackgroundColor?.(bgColor);

    applyTgSafeArea();

    tg.onEvent?.("safeAreaChanged", applyTgSafeArea);
    tg.onEvent?.("contentSafeAreaChanged", applyTgSafeArea);

    tgPostEvent("web_app_request_safe_area");
    tgPostEvent("web_app_request_content_safe_area");
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
    <StrictMode>
        <App />
    </StrictMode>,
);