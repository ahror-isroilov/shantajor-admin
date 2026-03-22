import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";

export type Theme = "light" | "dark" | "system";

interface ThemeContextValue {
    theme: Theme;
    resolvedTheme: "light" | "dark";
    setTheme: (theme: Theme) => void;
}

const STORAGE_KEY = "shantajor_theme";

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): "light" | "dark" {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

function applyTheme(resolved: "light" | "dark") {
    const html = document.documentElement;
    if (resolved === "dark") {
        html.classList.add("dark");
    } else {
        html.classList.remove("dark");
    }

    // Sync Telegram header/bg color
    const tg = (window as any).Telegram?.WebApp;
    if (tg?.setHeaderColor) {
        tg.setHeaderColor(resolved === "dark" ? "#111113" : "#FFF7F0");
    }
    if (tg?.setBackgroundColor) {
        tg.setBackgroundColor(resolved === "dark" ? "#111113" : "#FFF7F0");
    }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(() => {
        try {
            return (localStorage.getItem(STORAGE_KEY) as Theme) ?? "system";
        } catch {
            return "system";
        }
    });

    const resolvedTheme: "light" | "dark" =
        theme === "system" ? getSystemTheme() : theme;

    useEffect(() => {
        applyTheme(resolvedTheme);
    }, [resolvedTheme]);

    // Watch system preference changes when theme === "system"
    useEffect(() => {
        if (theme !== "system") return;
        const mq = window.matchMedia("(prefers-color-scheme: dark)");
        const handler = () => applyTheme(getSystemTheme());
        mq.addEventListener("change", handler);
        return () => mq.removeEventListener("change", handler);
    }, [theme]);

    const setTheme = (t: Theme) => {
        setThemeState(t);
        try {
            localStorage.setItem(STORAGE_KEY, t);
        } catch {}
    };

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
    return ctx;
}