import {
    createContext,
    useContext,
    useState,
    useCallback,
    type ReactNode,
} from "react";
import {api, handleApiError} from "./api-client";
import i18n from "./i18n";
import type {AuthUser, LoginRequest, LoginResponse, JwtPayload, Locale, TelegramLoginRequest} from "./types";

const AUTH_STORAGE_KEY = "zyrak_auth";

interface AuthContextValue {
    user: AuthUser | null;
    isAuthenticated: boolean;
    isSuper: boolean;
    login: (credentials: LoginRequest) => Promise<void>;
    loginWithTelegram: (data: TelegramLoginRequest) => Promise<{ isNewUser: boolean; telegramName: string | null }>;
    loginWithMiniApp: () => Promise<{ isNewUser: boolean; telegramName: string | null }>;
    logout: () => void;
    updateLocale: (locale: Locale) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function decodeJwtPayload(token: string): JwtPayload | null {
    try {
        const parts = token.split(".");
        const payload = parts[1];
        if (!payload) return null;
        const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
        return JSON.parse(decoded) as JwtPayload;
    } catch {
        return null;
    }
}

function isTokenExpired(token: string): boolean {
    const payload = decodeJwtPayload(token);
    if (!payload) return true;
    return Date.now() / 1000 > payload.exp;
}

function loadStoredUser(): AuthUser | null {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return null;
        const user = JSON.parse(raw) as AuthUser;
        if (!user.token || isTokenExpired(user.token)) {
            localStorage.removeItem(AUTH_STORAGE_KEY);
            return null;
        }
        return user;
    } catch {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        return null;
    }
}

function persistUser(user: AuthUser) {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
}

export function AuthProvider({children}: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(loadStoredUser);

    const login = useCallback(async (credentials: LoginRequest) => {
        try {
            const response = await api
                .post("admin/auth/login", {json: credentials})
                .json<LoginResponse>();

            const authUser: AuthUser = {
                username: response.username,
                role: response.role,
                ownerId: response.ownerId,
                token: response.token,
                plan: response.plan ?? "FREE",
                locale: response.locale ?? "uz",
                telegramName: response.telegramName ?? null,
            };

            persistUser(authUser);
            setUser(authUser);
            i18n.changeLanguage(authUser.locale);
        } catch (error) {
            await handleApiError(error);
        }
    }, []);

    const loginWithTelegram = useCallback(async (data: TelegramLoginRequest): Promise<{
        isNewUser: boolean;
        telegramName: string | null
    }> => {
        const response = await api
            .post("admin/auth/telegram", {json: data})
            .json<LoginResponse>();

        const authUser: AuthUser = {
            username: response.username,
            role: response.role,
            ownerId: response.ownerId,
            token: response.token,
            plan: response.plan ?? "FREE",
            locale: response.locale ?? "uz",
            telegramName: response.telegramName ?? null,
        };

        persistUser(authUser);
        setUser(authUser);
        i18n.changeLanguage(authUser.locale);

        return {
            isNewUser: response.isNewUser ?? false,
            telegramName: response.telegramName ?? null,
        };
    }, []);

    const loginWithMiniApp = useCallback(async (): Promise<{ isNewUser: boolean; telegramName: string | null }> => {
        const tg = window.Telegram?.WebApp;
        if (!tg) throw new Error("Not running inside a Telegram Mini App");

        // Tell Telegram we're ready - this finalizes initData
        tg.ready();
        tg.expand();

        // Wait briefly for initData to populate on slow clients
        let initData = tg.initData;
        if (!initData) {
            await new Promise(resolve => setTimeout(resolve, 150));
            initData = tg.initData;
        }

        if (!initData) {
            console.error('[TG] initData empty after wait', {
                initDataUnsafe: tg.initDataUnsafe
            });
            throw new Error("Telegram initData not available");
        }

        // Debug logs - compare hash with backend
        const params = new URLSearchParams(initData);
        console.log('[TG] MiniApp login attempt', {
            length: initData.length,
            hash: params.get('hash'),
            auth_date: params.get('auth_date'),
            query_id: params.get('query_id'),
            user: params.get('user')?.substring(0, 80) + '...',
        });

        const response = await api
            .post("admin/auth/telegram/miniapp", {json: {initData}})
            .json<LoginResponse>();

        const authUser: AuthUser = {
            username: response.username,
            role: response.role,
            ownerId: response.ownerId,
            token: response.token,
            plan: response.plan ?? "FREE",
            locale: response.locale ?? "uz",
            telegramName: response.telegramName ?? null,
        };

        persistUser(authUser);
        setUser(authUser);
        i18n.changeLanguage(authUser.locale);

        return {
            isNewUser: response.isNewUser ?? false,
            telegramName: response.telegramName ?? null,
        };
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setUser(null);
        window.location.href = "/login";
    }, []);

    const updateLocale = useCallback(async (locale: Locale) => {
        try {
            await api.put("admin/auth/locale", {json: {locale}});
            setUser((prev) => {
                if (!prev) return prev;
                const updated = {...prev, locale};
                persistUser(updated);
                return updated;
            });
            i18n.changeLanguage(locale);
        } catch (error) {
            await handleApiError(error);
        }
    }, []);

    const value: AuthContextValue = {
        user,
        isAuthenticated: user !== null,
        isSuper: user?.role === "SUPER_ADMIN",
        login,
        loginWithTelegram,
        loginWithMiniApp,
        logout,
        updateLocale,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}