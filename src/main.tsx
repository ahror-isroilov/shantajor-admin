import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./app";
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
        requestFullscreen?: () => void;
        safeAreaInset?: { top: number; bottom: number; left: number; right: number };
        contentSafeAreaInset?: { top: number; bottom: number; left: number; right: number };
        onEvent: (event: string, cb: () => void) => void;
      };
    };
  }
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

  // Apply safe area insets as CSS variables.
  // Also re-apply on safeAreaChanged since the values arrive after ready().
  const applySafeArea = () => {
    const top = tg.safeAreaInset?.top ?? 0;
    const contentTop = tg.contentSafeAreaInset?.top ?? 0;
    // Use the larger of the two — safeAreaInset covers device notch,
    // contentSafeAreaInset covers Telegram's own header overlay.
    const finalTop = Math.max(top, contentTop);
    document.documentElement.style.setProperty("--tg-safe-top", `${finalTop}px`);
  };

  applySafeArea();
  if (typeof tg.onEvent === "function") {
    tg.onEvent("safeAreaChanged", applySafeArea);
    tg.onEvent("contentSafeAreaChanged", applySafeArea);
  }
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
);