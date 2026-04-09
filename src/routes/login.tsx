import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/auth";
import { LoginRequestSchema } from "@/lib/schemas";
import type { LoginRequest, TelegramLoginRequest } from "@/lib/types";
import { ApiRequestError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({
    component: LoginPage,
});

// Telegram widget injects onTelegramAuth into window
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

function TelegramButton({ onAuth, loading }: {
    onAuth: (user: TelegramWidgetUser) => void;
    loading: boolean;
}) {
    useEffect(() => {
        window.onTelegramAuth = onAuth;

        // Remove any existing widget script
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
            const s = document.getElementById("tg-login-script");
            if (s) s.remove();
        };
    }, [onAuth]);

    return (
        <div
            id="tg-widget-container"
            className="relative w-full"
            style={{ minHeight: 56 }}
        >
            {/* Overlay button — shows while widget loads or is processing */}
            <div
                className={[
                    "absolute inset-0 flex items-center justify-center gap-2.5 rounded-2xl border border-black/[0.08] dark:border-white/[0.10]",
                    "bg-[#2AABEE]/10 dark:bg-[#2AABEE]/15 text-[#1D8DC0] dark:text-[#54C6F7]",
                    "text-[15px] font-semibold transition-opacity pointer-events-none",
                    loading ? "opacity-100" : "opacity-0",
                ].join(" ")}
            >
                <TelegramIcon className="w-5 h-5 shrink-0" />
                Telegram…
            </div>
            {/* Actual widget renders inside the container div via script */}
        </div>
    );
}

function TelegramIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
            <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.833.941z" />
        </svg>
    );
}

function LoginPage() {
    const { t } = useTranslation();
    const { login, loginWithTelegram, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [tgLoading, setTgLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        setError,
    } = useForm<LoginRequest>({
        resolver: zodResolver(LoginRequestSchema),
    });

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
                if (err.status === 401 || err.status === 405) {
                    // Could be a Telegram-only account trying classic login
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

    const handleTelegramAuth = useCallback(async (user: TelegramWidgetUser) => {
        setTgLoading(true);
        try {
            const payload: TelegramLoginRequest = {
                id: user.id,
                firstName: user.first_name,
                lastName: user.last_name,
                username: user.username,
                photoUrl: user.photo_url,
                authDate: user.auth_date,
                hash: user.hash,
            };
            const { isNewUser, telegramName } = await loginWithTelegram(payload);
            const displayName = telegramName ?? user.first_name;
            if (isNewUser) {
                toast.success(t("login.welcomeNew", { name: displayName }));
            } else {
                toast.success(t("login.welcomeBack"));
            }
            navigate({ to: "/" });
        } catch (err) {
            if (err instanceof ApiRequestError) {
                if (err.status === 400) {
                    const msg = err.message?.includes("expired")
                        ? t("login.telegramExpired")
                        : t("login.telegramFailed");
                    toast.error(msg);
                } else if (err.status === 401) {
                    toast.error(t("login.invalidCredentials"));
                } else {
                    toast.error(t("login.telegramFailed"));
                }
            } else {
                toast.error(t("login.telegramFailed"));
            }
        } finally {
            setTgLoading(false);
        }
    }, [loginWithTelegram, navigate, t]);

    return (
        <div className="relative min-h-[100dvh] bg-surface flex flex-col items-center px-8 overflow-x-hidden">

            {/* Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute -top-20 right-0 w-48 h-48 bg-primary-100/20 rounded-full blur-[60px]" />
                <div className="absolute bottom-32 -left-20 w-56 h-56 bg-primary-50/25 rounded-full blur-[60px]" />
            </div>

            <div className="relative z-10 w-full max-w-[280px] flex flex-col items-center justify-center flex-1 py-12 transform-gpu will-change-transform [backface-visibility:hidden]">

                {/* Avatar */}
                <div
                    className="w-[80px] h-[80px] rounded-[24px] overflow-hidden shadow-lg shadow-black/15 mb-8 ring-2 ring-white/60 shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease both" }}
                >
                    <img
                        src="/login-avatar.jpg"
                        alt="Zyrak"
                        className="w-full h-full object-cover"
                        draggable={false}
                    />
                </div>

                {/* Title */}
                <h1
                    className="text-[22px] font-semibold tracking-tight font-display shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease 0.1s both" }}
                >
                    Zyrak
                </h1>
                <p
                    className="text-[13px] text-text-tertiary mt-1 mb-10 shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease 0.15s both" }}
                >
                    {t("login.subtitle")}
                </p>

                {/* Classic login form */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="w-full shrink-0"
                    style={{ animation: "login-slide-up 0.5s ease 0.2s both" }}
                >
                    <div className="rounded-3xl border border-black/[0.08] dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.05] backdrop-blur-sm overflow-hidden mb-4">
                        <input
                            placeholder={t("login.usernamePlaceholder")}
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            className="w-full bg-transparent px-4 h-14 text-base caret-primary-500 placeholder:text-text-tertiary focus:outline-none focus:bg-white/30 dark:focus:bg-white/8 transition-colors duration-200"
                            {...register("username")}
                        />
                        <div className="h-px bg-black/[0.06] dark:bg-white/[0.08]" />
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder={t("login.passwordPlaceholder")}
                                autoComplete="current-password"
                                className="w-full bg-transparent px-4 h-14 pr-12 text-base caret-primary-500 placeholder:text-text-tertiary focus:outline-none focus:bg-white/30 dark:focus:bg-white/8 transition-colors duration-200"
                                {...register("password")}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full text-text-tertiary/60 active:bg-black/5 transition-colors duration-150"
                                tabIndex={-1}
                            >
                                {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                            </button>
                        </div>
                    </div>

                    {(errors.username || errors.password) && (
                        <div className="mb-4" style={{ animation: "login-fade-in 0.2s ease both" }}>
                            <p className="text-[13px] text-danger text-center">
                                {errors.username?.message || errors.password?.message}
                            </p>
                        </div>
                    )}

                    <Button
                        type="submit"
                        className="w-full h-14 text-[16px] font-semibold rounded-2xl"
                        size="lg"
                        loading={isSubmitting}
                    >
                        {!isSubmitting && (
                            <>
                                {t("login.signIn")}
                                <ArrowRight className="w-5 h-5 ml-1" />
                            </>
                        )}
                        {isSubmitting && t("login.signingIn")}
                    </Button>
                </form>

                {/* Divider */}
                <div
                    className="w-full flex items-center gap-3 my-5 shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease 0.3s both" }}
                >
                    <div className="flex-1 h-px bg-black/[0.08] dark:bg-white/[0.08]" />
                    <span className="text-[12px] text-text-tertiary font-medium">{t("login.orDivider")}</span>
                    <div className="flex-1 h-px bg-black/[0.08] dark:bg-white/[0.08]" />
                </div>

                {/* Telegram Login */}
                <div
                    className="w-full shrink-0"
                    style={{ animation: "login-slide-up 0.5s ease 0.35s both" }}
                >
                    <TelegramButton onAuth={handleTelegramAuth} loading={tgLoading} />
                </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 pb-8">
                <p
                    className="text-[11px] text-text-tertiary/40 tracking-wider uppercase"
                    style={{ animation: "login-fade-in 0.5s ease 0.4s both" }}
                >
                    Zyrak
                </p>
            </div>

            <style>{`
                @keyframes login-fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes login-slide-up {
                    from { opacity: 0; transform: translate3d(0, 16px, 0); }
                    to { opacity: 1; transform: translate3d(0, 0, 0); }
                }
                /* Hide Telegram widget iframe border/background */
                #tg-widget-container iframe {
                    border-radius: 16px !important;
                    width: 100% !important;
                }
            `}</style>
        </div>
    );
}