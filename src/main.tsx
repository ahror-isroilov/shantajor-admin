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
        safeAreaInset?: { top: number; bottom: number; left: number; right: number };
        contentSafeAreaInset?: { top: number; bottom: number; left: number; right: number };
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
  // Match Telegram's header and background to the app surface color
  // so the top bar blends seamlessly with the app
  if (typeof tg.setHeaderColor === "function") {
    tg.setHeaderColor("#FFF7F0");
  }
  if (typeof tg.setBackgroundColor === "function") {
    tg.setBackgroundColor("#FFF7F0");
  }
  // Expose Telegram safe area insets as CSS variables for layout use
  const top = tg.safeAreaInset?.top ?? tg.contentSafeAreaInset?.top ?? 0;
  document.documentElement.style.setProperty("--tg-header-height", `${top}px`);
}

const root = document.getElementById("root");
if (!root) throw new Error("Root element not found");

createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
);