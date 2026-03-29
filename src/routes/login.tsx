import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { LoginRequestSchema } from "@/lib/schemas";
import type { LoginRequest } from "@/lib/types";
import { ApiRequestError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/login")({
    component: LoginPage,
});

function LoginPage() {
    const { t } = useTranslation();
    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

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
                    setError("password", { message: t("login.invalidCredentials") });
                } else {
                    toast.error(t("login.failed"));
                }
            }
        }
    };

    return (
        // Replaced fixed inset-0 with a min-h-[100dvh] scrolling container
        <div className="relative min-h-[100dvh] bg-surface flex flex-col items-center px-8 overflow-x-hidden">

            {/* Background */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute -top-20 right-0 w-48 h-48 bg-primary-100/20 rounded-full blur-[60px]" />
                <div className="absolute bottom-32 -left-20 w-56 h-56 bg-primary-50/25 rounded-full blur-[60px]" />
            </div>

            {/* Content Wrapper - pushes content to the center natively */}
            <div className="relative z-10 w-full max-w-[280px] flex flex-col items-center justify-center flex-1 py-12 transform-gpu will-change-transform [backface-visibility:hidden]">

                {/* Avatar photo (shrink-0 prevents flexbox from squishing it when keyboard opens) */}
                <div
                    className="w-[80px] h-[80px] rounded-[24px] overflow-hidden shadow-lg shadow-black/15 mb-8 ring-2 ring-white/60 shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease both" }}
                >
                    <img
                        src="/login-avatar.jpg"
                        alt="Shantajor"
                        className="w-full h-full object-cover"
                        draggable={false}
                    />
                </div>

                {/* Title */}
                <h1
                    className="text-[22px] font-semibold tracking-tight font-display shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease 0.1s both" }}
                >
                    Shantajor
                </h1>
                <p
                    className="text-[13px] text-text-tertiary mt-1 mb-10 shrink-0"
                    style={{ animation: "login-fade-in 0.5s ease 0.15s both" }}
                >
                    {t("login.subtitle")}
                </p>

                {/* Form */}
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
                                {showPassword ? (
                                    <EyeOff className="w-[18px] h-[18px]" />
                                ) : (
                                    <Eye className="w-[18px] h-[18px]" />
                                )}
                            </button>
                        </div>
                    </div>

                    {(errors.username || errors.password) && (
                        <div
                            className="mb-4"
                            style={{ animation: "login-fade-in 0.2s ease both" }}
                        >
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
            </div>

            {/* Footer - natively sits at the bottom of the flex column */}
            <div className="shrink-0 pb-8">
                <p
                    className="text-[11px] text-text-tertiary/40 tracking-wider uppercase"
                    style={{ animation: "login-fade-in 0.5s ease 0.4s both" }}
                >
                    Shantajor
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
      `}</style>
        </div>
    );
}