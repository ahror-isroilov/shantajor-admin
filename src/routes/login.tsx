import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, ArrowRight, Loader2, ChevronDown } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth";
import { LoginRequestSchema } from "@/lib/schemas";
import type { LoginRequest } from "@/lib/types";
import { ApiRequestError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import i18n from "@/lib/i18n";

export const Route = createFileRoute("/login")({
    component: LoginPage,
});

declare global {
    interface Window {
        onTelegramAuth?: (user: TelegramWidgetUser) => void;
        TelegramLoginWidget?: unknown;
    }
}

interface TelegramWidgetUser {
    id: number;
    first_name: string;
    last_name?: string;
    username?: string;
    photo_url?: string;
    auth_date: number;
    hash: string;
}

const BOT_USERNAME = import.meta.env.VITE_TELEGRAM_BOT_USERNAME ?? "zyrakuzbot";

/** Returns true when running inside Telegram Mini App with valid initData */
function isMiniApp(): boolean {
    return !!window.Telegram?.WebApp?.initData;
}

/** Get the Telegram user from initDataUnsafe for display */
function getMiniAppUser() {
    return window.Telegram?.WebApp?.initDataUnsafe?.user ?? null;
}

const LANGS = [
    { code: "uz", label: "O'z" },
    { code: "ru", label: "Ru" },
] as const;
type LangCode = typeof LANGS[number]["code"];

function LanguageToggle() {
    const { i18n: i18nHook } = useTranslation();
    const current = (i18nHook.language?.slice(0, 2) ?? "uz") as LangCode;
    return (
        <div className="flex gap-0.5 p-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.08] border border-zk-border">
            {LANGS.map(({ code, label }) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => i18n.changeLanguage(code)}
                    className={[
                        "px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all duration-150",
                        current === code
                            ? "bg-zk-accent text-zk-on-accent"
                            : "text-zk-tertiary hover:text-zk-secondary",
                    ].join(" ")}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

/**
 * Zyrak logomark — an abstract, sharp "Z" spark on an accent tile.
 * Monochrome + single accent; no person/character avatar (design system §1).
 */
function ZyrakMark({ className }: { className?: string }) {
    return (
        <div
            className={[
                "relative flex items-center justify-center rounded-zk-lg overflow-hidden",
                "shadow-[var(--elevation-md)]",
                className,
            ].filter(Boolean).join(" ")}
            style={{
                background: "linear-gradient(135deg, var(--accent-500), var(--accent-600))",
            }}
        >
            <svg viewBox="0 0 48 48" fill="none" className="w-1/2 h-1/2">
                {/* sharp Z */}
                <path
                    d="M14 13H34L16 35H34"
                    stroke="white"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
                {/* spark node */}
                <path
                    d="M35 9.5L36.4 12.6L39.5 14L36.4 15.4L35 18.5L33.6 15.4L30.5 14L33.6 12.6L35 9.5Z"
                    fill="white"
                    fillOpacity="0.9"
                />
            </svg>
        </div>
    );
}

function TelegramIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" className={className}>
            <path
                d="M20.665 3.717L2.93 10.362c-1.22.489-1.213 1.168-.222 1.469l4.538 1.418 10.526-6.635c.495-.301.947-.14.575.192L9.373 15.28l-.318 4.702c.466 0 .673-.214.934-.466l2.241-2.178 4.657 3.44c.858.474 1.476.229 1.69-.796l3.057-14.4c.315-1.262-.48-1.834-1.969-1.865z"
                fill="currentColor"
            />
        </svg>
    );
}

/**
 * Mini App variant — the primary auth path. Full-width primary (accent) button
 * using initData, no external browser. One accent only (design system §5, §10.1).
 */
function MiniAppTelegramButton({ onAuth, loading }: {
    onAuth: () => void;
    loading: boolean;
}) {
    const { t } = useTranslation();
    const tgUser = getMiniAppUser();
    const displayName = tgUser
        ? [tgUser.first_name, tgUser.last_name].filter(Boolean).join(" ")
        : null;

    return (
        <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={onAuth}
            loading={loading}
            className="w-full"
        >
            {!loading && <TelegramIcon className="w-5 h-5 shrink-0" />}
            {loading
                ? t("login.signingIn")
                : displayName
                    ? t("login.continueAs", { name: displayName })
                    : t("login.telegramContinue")
            }
        </Button>
    );
}

/** Browser variant — Telegram Login Widget iframe */
function TelegramWidgetButton({ onAuth, loading }: {
    onAuth: (user: TelegramWidgetUser) => void;
    loading: boolean;
}) {
    useEffect(() => {
        window.onTelegramAuth = onAuth;
        const existing = document.getElementById("tg-login-script");
        if (existing) existing.remove();

        const script = document.createElement("script");
        script.id = "tg-login-script";
        script.src = "https://telegram.org/js/telegram-widget.js?22";
        script.setAttribute("data-telegram-login", BOT_USERNAME);
        script.setAttribute("data-size", "large");
        script.setAttribute("data-onauth", "onTelegramAuth(user)");
        script.setAttribute("data-request-access", "write");
        script.setAttribute("data-userpic", "false");
        script.async = true;

        const container = document.getElementById("tg-widget-container");
        if (container) container.appendChild(script);

        return () => {
            window.onTelegramAuth = undefined;
            document.getElementById("tg-login-script")?.remove();
        };
    }, [onAuth]);

    return (
        <div
            id="tg-widget-container"
            className="relative w-full flex justify-center"
            style={{ minHeight: 56 }}
        >
            <div className={[
                "absolute inset-0 flex items-center justify-center gap-2.5 rounded-full",
                "bg-zk-accent-tint text-zk-accent",
                "text-zk-body-md transition-opacity pointer-events-none",
                loading ? "opacity-100" : "opacity-0",
            ].join(" ")}>
                <Loader2 className="w-5 h-5 shrink-0 animate-spin" />
                {/* label intentionally minimal while the native widget mounts */}
            </div>
        </div>
    );
}

function LoginPage() {
    const { t } = useTranslation();
    const { login, loginWithTelegram, loginWithMiniApp, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showPasswordForm, setShowPasswordForm] = useState(false);
    const [tgLoading, setTgLoading] = useState(false);
    const [exiting, setExiting] = useState(false);
    const [termsAgreed, setTermsAgreed] = useState(false);
    const miniApp = isMiniApp();

    // Onboarding-aware: distinguish a first launch from a returning visitor
    // (design system §10.1) — purely a presentational cue, no auth side effects.
    const [firstLaunch] = useState(() => {
        try { return !localStorage.getItem("zyrak_seen_login"); } catch { return true; }
    });
    useEffect(() => {
        try { localStorage.setItem("zyrak_seen_login", "1"); } catch { /* ignore */ }
    }, []);

    const navigateToRestoration = () => {
        setExiting(true);
        setTimeout(() => navigate({ to: "/account-restoration" as any }), 220);
    };

    const { register, handleSubmit, formState: { errors, isSubmitting }, setError } =
        useForm<LoginRequest>({ resolver: zodResolver(LoginRequestSchema) });

    if (isAuthenticated) {
        navigate({ to: "/" });
        return null;
    }

    const onSubmit = async (data: LoginRequest) => {
        try {
            await login(data);
            toast.success(t("login.welcome"));
            navigate({ to: "/" });
        } catch (err) {
            if (err instanceof ApiRequestError) {
                if (err.status === 423 && err.errorCode === "ACCOUNT_PENDING_DELETION") {
                    sessionStorage.setItem("zyrak_pending_deletion", JSON.stringify({
                        username: err.username ?? "",
                        scheduledDeleteAt: err.scheduledDeleteAt ?? "",
                    }));
                    navigateToRestoration();
                    return;
                }
                if (err.status === 401 || err.status === 405) {
                    const msg = err.message?.includes("Telegram")
                        ? t("login.telegramOnly")
                        : t("login.invalidCredentials");
                    setError("password", { message: msg });
                } else {
                    toast.error(t("login.failed"));
                }
            }
        }
    };

    const handleTelegramResult = useCallback(async (
        fn: () => Promise<{ isNewUser: boolean; telegramName: string | null }>
    ) => {
        setTgLoading(true);
        try {
            const { isNewUser, telegramName } = await fn();
            const displayName = telegramName ?? getMiniAppUser()?.first_name ?? "";
            toast.success(isNewUser
                ? t("login.welcomeNew", { name: displayName })
                : t("login.welcomeBack")
            );
            navigate({ to: "/" });
        } catch (err) {
            if (err instanceof ApiRequestError) {
                if (err.status === 423 && err.errorCode === "ACCOUNT_PENDING_DELETION") {
                    sessionStorage.setItem("zyrak_pending_deletion", JSON.stringify({
                        username: err.username ?? "",
                        scheduledDeleteAt: err.scheduledDeleteAt ?? "",
                    }));
                    navigateToRestoration();
                    return;
                }
                const msg = err.status === 400
                    ? (err.message?.includes("expired") ? t("login.telegramExpired") : t("login.telegramFailed"))
                    : err.status === 401 ? t("login.invalidCredentials")
                        : t("login.telegramFailed");
                toast.error(msg);
            } else {
                toast.error(t("login.telegramFailed"));
            }
        } finally {
            setTgLoading(false);
        }
    }, [loginWithMiniApp, navigate, t]);

    const handleWidgetAuth = useCallback((user: TelegramWidgetUser) => {
        handleTelegramResult(() => loginWithTelegram({
            id: user.id,
            firstName: user.first_name,
            lastName: user.last_name,
            username: user.username,
            photoUrl: user.photo_url,
            authDate: user.auth_date,
            hash: user.hash,
        }));
    }, [handleTelegramResult, loginWithTelegram]);

    return (
        <div className={`relative min-h-[100dvh] bg-zk-base text-zk flex flex-col items-center px-6 overflow-x-hidden ${exiting ? "animate-slide-out-right" : ""}`}>

            {/* Language toggle */}
            {!miniApp && (
                <div className="fixed top-4 right-4 z-20" style={{ animation: "login-fade-in 0.4s ease 0.1s both" }}>
                    <LanguageToggle />
                </div>
            )}

            {/* Calm accent glow — one subtle light source, not decorative blobs */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div
                    className="absolute -top-24 left-1/2 -translate-x-1/2 w-72 h-72 rounded-full blur-[80px]"
                    style={{ background: "var(--accent-tint)" }}
                />
            </div>

            <div className="relative z-10 w-full max-w-[300px] flex flex-col items-center justify-center flex-1 py-12 transform-gpu will-change-transform [backface-visibility:hidden]">

                {/* Logomark */}
                <ZyrakMark
                    className="w-[72px] h-[72px] mb-7 shrink-0"
                />

                {/* Wordmark */}
                <h1 className="text-zk-title font-display text-zk shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease 0.1s both" }}>
                    Zyrak
                </h1>

                {/* Value prop (first launch) / warm welcome (returning) */}
                <p className="text-zk-caption text-zk-secondary text-center mt-2 mb-10 max-w-[260px] leading-relaxed shrink-0"
                   style={{ animation: "login-fade-in 0.5s ease 0.15s both" }}>
                    {firstLaunch ? t("login.valueProp") : t("login.welcomeBack")}
                </p>

                {/* Terms agreement — gates both auth paths */}
                <label
                    className="w-full flex items-start gap-2.5 cursor-pointer mb-5 shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease 0.2s both" }}
                >
                    <div className={[
                        "w-5 h-5 rounded-[6px] border-[1.5px] flex items-center justify-center shrink-0 mt-px transition-all duration-150",
                        termsAgreed
                            ? "bg-zk-accent border-zk-accent"
                            : "bg-transparent border-zk-border-strong",
                    ].join(" ")}
                         onClick={() => setTermsAgreed(v => !v)}
                    >
                        {termsAgreed && (
                            <svg width="11" height="8" viewBox="0 0 11 8" fill="none">
                                <path d="M1 4L4 7L10 1" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        )}
                    </div>
                    <p className="text-zk-caption text-zk-tertiary leading-relaxed" onClick={() => setTermsAgreed(v => !v)}>
                        {t("login.termsPrefix")}{" "}
                        <Link to="/terms" className="text-zk-accent underline underline-offset-2" onClick={e => e.stopPropagation()}>
                            {t("login.termsLink")}
                        </Link>
                        {" "}{t("login.termsAnd")}{" "}
                        <Link to="/privacy" className="text-zk-accent underline underline-offset-2" onClick={e => e.stopPropagation()}>
                            {t("login.privacyLink")}
                        </Link>
                    </p>
                </label>

                {/* PRIMARY PATH — Telegram */}
                <div className={["w-full shrink-0 transition-opacity duration-200", !termsAgreed && "opacity-40 pointer-events-none"].filter(Boolean).join(" ")}
                     style={{ animation: "login-slide-up 0.5s ease 0.25s both" }}>
                    {miniApp
                        ? <MiniAppTelegramButton
                            onAuth={() => handleTelegramResult(loginWithMiniApp)}
                            loading={tgLoading}
                        />
                        : <TelegramWidgetButton onAuth={handleWidgetAuth} loading={tgLoading} />
                    }
                </div>

                {/* FALLBACK — collapsed password form (power users / outside Telegram) */}
                <div className="w-full shrink-0 mt-5" style={{ animation: "login-fade-in 0.5s ease 0.32s both" }}>
                    {!showPasswordForm ? (
                        <button
                            type="button"
                            onClick={() => setShowPasswordForm(true)}
                            className="w-full flex items-center justify-center gap-1.5 py-2 text-zk-caption text-zk-tertiary hover:text-zk-secondary transition-colors duration-150"
                        >
                            {t("login.passwordOption")}
                            <ChevronDown className="w-4 h-4" />
                        </button>
                    ) : (
                        <form onSubmit={handleSubmit(onSubmit)} className="w-full"
                              style={{ animation: "login-slide-up 0.3s ease both" }}>
                            <div className="rounded-zk-md border border-zk-border bg-zk-elevated overflow-hidden mb-3">
                                <input
                                    placeholder={t("login.usernamePlaceholder")}
                                    autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                                    className="w-full bg-transparent px-4 h-12 text-zk-body-md text-zk caret-[var(--accent-600)] placeholder:text-zk-tertiary focus:outline-none"
                                    {...register("username")}
                                />
                                <div className="h-px bg-zk-border" />
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder={t("login.passwordPlaceholder")}
                                        autoComplete="current-password"
                                        className="w-full bg-transparent px-4 h-12 pr-12 text-zk-body-md text-zk caret-[var(--accent-600)] placeholder:text-zk-tertiary focus:outline-none"
                                        {...register("password")}
                                    />
                                    <button type="button" onClick={() => setShowPassword((v) => !v)}
                                            aria-label={t("common.togglePassword")}
                                            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full text-zk-tertiary active:bg-black/5 dark:active:bg-white/10 transition-colors duration-150"
                                            tabIndex={-1}>
                                        {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                                    </button>
                                </div>
                            </div>

                            {(errors.username || errors.password) && (
                                <div className="mb-3" style={{ animation: "login-fade-in 0.2s ease both" }}>
                                    <p className="text-zk-caption text-zk-danger text-center">
                                        {errors.username?.message || errors.password?.message}
                                    </p>
                                </div>
                            )}

                            <Button type="submit" variant="secondary" size="lg" className="w-full" loading={isSubmitting} disabled={!termsAgreed}>
                                {!isSubmitting && <>{t("login.signIn")}<ArrowRight className="w-5 h-5" /></>}
                                {isSubmitting && t("login.signingIn")}
                            </Button>
                        </form>
                    )}
                </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 pb-8">
                <p className="zk-overline text-zk-tertiary/50"
                   style={{ animation: "login-fade-in 0.5s ease 0.4s both" }}>
                    Zyrak
                </p>
            </div>

            <style>{`
                @keyframes login-fade-in { from { opacity: 0; } to { opacity: 1; } }
                @keyframes login-slide-up { from { opacity: 0; transform: translate3d(0, 16px, 0); } to { opacity: 1; transform: translate3d(0, 0, 0); } }
                #tg-widget-container iframe { border-radius: 9999px !important; width: 100% !important; }
            `}</style>
        </div>
    );
}
