import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
import "./globals.css";
import i18n from "@/lib/i18n";

// Telegram Mini App type declarations
declare global {
    interface Window {
        Telegram?: {
            WebApp?: {
                expand: () => void;
                ready: () => void;
                isExpanded: boolean;
                initData: string;
                initDataUnsafe?: {
                    user?: {
                        id: number;
                        first_name: string;
                        last_name?: string;
                        username?: string;
                        language_code?: string;
                        photo_url?: string;
                    };
                };
                disableVerticalSwipes?: () => void;
                setHeaderColor?: (color: string) => void;
                setBackgroundColor?: (color: string) => void;
                safeAreaInset?: { top: number; bottom: number; left: number; right: number };
                contentSafeAreaInset?: { top: number; bottom: number; left: number; right: number };
                onEvent?: (event: string, cb: () => void) => void;
                openTelegramLink?: (url: string) => void;
                openLink?: (url: string, options?: { try_instant_view?: boolean }) => void;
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

// Prevent Ctrl+wheel zoom in browser and Telegram desktop WebView
document.addEventListener("wheel", (e) => {
    if (e.ctrlKey) e.preventDefault();
}, { passive: false });

const tg = window.Telegram?.WebApp;
if (tg) {
    tg.ready();
    tg.expand();
    tg.disableVerticalSwipes?.();

    // Read stored theme before React mounts so overscroll color is correct immediately
    const storedTheme = (() => {
        try { return localStorage.getItem("zyrak_theme") ?? "system"; } catch { return "system"; }
    })();
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const isDark = storedTheme === "dark" || (storedTheme === "system" && prefersDark);
    const bgColor = isDark ? "#08080B" : "#FFFFFF";
    tg.setHeaderColor?.(bgColor);
    tg.setBackgroundColor?.(bgColor);

    // Apply any values already available synchronously
    applyTgSafeArea();

    // Listen for updates — Telegram fires these after ready()
    tg.onEvent?.("safeAreaChanged", applyTgSafeArea);
    tg.onEvent?.("contentSafeAreaChanged", applyTgSafeArea);

    // Explicitly request safe area values via the native bridge.
    // Per the docs, calling these causes Telegram to emit the events above
    // with the real pixel values.
    tgPostEvent("web_app_request_safe_area");
    tgPostEvent("web_app_request_content_safe_area");
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

// Apply stored locale before first render so UI is immediately in the correct language
try {
    const raw = localStorage.getItem("zyrak_auth");
    if (raw) {
        const stored = JSON.parse(raw) as { locale?: string };
        if (stored.locale === "ru" || stored.locale === "uz") {
            i18n.changeLanguage(stored.locale);
        }
    }
} catch {
    // Ignore — default "uz" will be used
}

createRoot(root).render(
    <StrictMode>
        <App />
    </StrictMode>,
);