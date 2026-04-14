import {
    createContext,
    useContext,
    useState,
    useCallback,
    type ReactNode,
} from "react";
import { api, handleApiError, ApiRequestError } from "./api-client";
import i18n from "./i18n";
import type { AuthUser, LoginRequest, LoginResponse, JwtPayload, Locale, TelegramLoginRequest } from "./types";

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

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(loadStoredUser);

    const handlePendingDeletion = useCallback((err: unknown): never | false => {
        if (
            err instanceof ApiRequestError &&
            err.status === 423 &&
            err.errorCode === "ACCOUNT_PENDING_DELETION"
        ) {
            sessionStorage.setItem("zyrak_pending_deletion", JSON.stringify({
                username: err.username ?? "",
                scheduledDeleteAt: err.scheduledDeleteAt ?? "",
            }));
            window.location.href = "/account-restoration";
            // Throw so the caller's try/catch does not continue executing
            throw new ApiRequestError({
                status: 423,
                error: "ACCOUNT_PENDING_DELETION",
                errorCode: "ACCOUNT_PENDING_DELETION",
                message: "Redirecting to account restoration",
            });
        }
        return false;
    }, []);

    const login = useCallback(async (credentials: LoginRequest) => {
        try {
            const response = await api
                .post("admin/auth/login", { json: credentials })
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
            let parsed: unknown = error;
            try { await handleApiError(error); } catch (e) { parsed = e; }
            handlePendingDeletion(parsed);
            if (parsed instanceof ApiRequestError) throw parsed;
            throw error;
        }
    }, [handlePendingDeletion]);

    const loginWithTelegram = useCallback(async (data: TelegramLoginRequest): Promise<{ isNewUser: boolean; telegramName: string | null }> => {
        try {
            const response = await api
                .post("admin/auth/telegram", { json: data })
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
        } catch (error) {
            let parsed: unknown = error;
            try { await handleApiError(error); } catch (e) { parsed = e; }
            handlePendingDeletion(parsed);
            if (parsed instanceof ApiRequestError) throw parsed;
            throw error;
        }
    }, [handlePendingDeletion]);

    const loginWithMiniApp = useCallback(async (): Promise<{ isNewUser: boolean; telegramName: string | null }> => {
        const initData = window.Telegram?.WebApp?.initData;
        if (!initData) throw new Error("Not running inside a Telegram Mini App");

        try {
            const response = await api
                .post("admin/auth/telegram/miniapp", { json: { initData } })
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
        } catch (error) {
            let parsed: unknown = error;
            try { await handleApiError(error); } catch (e) { parsed = e; }
            handlePendingDeletion(parsed);
            if (parsed instanceof ApiRequestError) throw parsed;
            throw error;
        }
    }, [handlePendingDeletion]);

    const logout = useCallback(() => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setUser(null);
        window.location.href = "/login";
    }, []);

    const updateLocale = useCallback(async (locale: Locale) => {
        try {
            await api.put("admin/auth/locale", { json: { locale } });
            setUser((prev) => {
                if (!prev) return prev;
                const updated = { ...prev, locale };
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