import {createFileRoute, useNavigate} from "@tanstack/react-router";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {toast} from "sonner";
import {Eye, EyeOff, ArrowRight} from "lucide-react";
import {useState} from "react";
import {useAuth} from "@/lib/auth";
import {LoginRequestSchema} from "@/lib/schemas";
import type {LoginRequest} from "@/lib/types";
import {ApiRequestError} from "@/lib/api-client";
import {Button} from "@/components/ui/button";

export const Route = createFileRoute("/login")({
    component: LoginPage,
});

function LoginPage() {
    const {login, isAuthenticated} = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    // Track input focus to natively slide the form up
    const [isFocused, setIsFocused] = useState(false);

    if (isAuthenticated) {
        navigate({to: "/"});
        return null;
    }

    const {
        register,
        handleSubmit,
        formState: {errors, isSubmitting},
        setError,
    } = useForm<LoginRequest>({
        resolver: zodResolver(LoginRequestSchema),
    });

    const onSubmit = async (data: LoginRequest) => {
        try {
            await login(data);
            toast.success("Welcome back!");
            navigate({to: "/"});
        } catch (err) {
            if (err instanceof ApiRequestError) {
                if (err.status === 401 || err.status === 405) {
                    setError("password", {message: "Invalid username or password"});
                } else {
                    toast.error(err.message);
                }
            }
        }
    };

    return (
        <div
            className="fixed inset-0 bg-surface overflow-hidden touch-none"
            onTouchMove={(e) => {
                if (
                    !(e.target instanceof HTMLInputElement) &&
                    !(e.target instanceof HTMLTextAreaElement)
                ) {
                    e.preventDefault();
                }
            }}
        >
            {/* Background */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute -top-20 right-0 w-64 h-64 bg-primary-100/30 rounded-full blur-[80px]"/>
                <div className="absolute bottom-32 -left-20 w-72 h-72 bg-primary-50/40 rounded-full blur-[80px]"/>
            </div>

            {/* Content — Smooth CSS-only keyboard shift */}
            <div
                className="absolute inset-0 flex flex-col items-center justify-center px-8"
                style={{
                    transition: "transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
                    // Shifts the entire block up by 8vh when the keyboard opens
                    transform: isFocused ? "translateY(-8vh)" : "translateY(0)",
                    willChange: "transform",
                }}
            >
                {/* Avatar photo */}
                <div
                    className="w-[80px] h-[80px] rounded-[24px] overflow-hidden shadow-lg shadow-black/15 mb-8 ring-2 ring-white/60"
                    style={{animation: "login-fade-in 0.5s ease both"}}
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
                    className="text-[22px] font-semibold tracking-tight font-display"
                    style={{animation: "login-fade-in 0.5s ease 0.1s both"}}
                >
                    Shantajor
                </h1>
                <p
                    className="text-[13px] text-text-tertiary mt-1 mb-10"
                    style={{animation: "login-fade-in 0.5s ease 0.15s both"}}
                >
                    Sign in to continue
                </p>

                {/* Form */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="w-full max-w-[280px]"
                    style={{animation: "login-slide-up 0.5s ease 0.2s both"}}
                >
                    {/* Grouped iOS-style inputs */}
                    <div
                        className="rounded-3xl border border-black/[0.08] bg-white/60 backdrop-blur-sm overflow-hidden mb-4">
                        {/* Username */}
                        <input
                            placeholder="Username"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            onFocus={() => setIsFocused(true)}
                            className="w-full bg-transparent px-4 h-14 text-base caret-primary-500 placeholder:text-text-tertiary focus:outline-none focus:bg-white/30 transition-colors duration-200"
                            {...register("username", {
                                onBlur: () => setIsFocused(false),
                            })}
                        />

                        <div className="h-px bg-black/[0.06] mx-4"/>

                        {/* Password */}
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                autoComplete="current-password"
                                onFocus={() => setIsFocused(true)}
                                className="w-full bg-transparent px-4 h-14 pr-12 text-base caret-primary-500 placeholder:text-text-tertiary focus:outline-none focus:bg-white/30 transition-colors duration-200"
                                {...register("password", {
                                    onBlur: () => setIsFocused(false),
                                })}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full text-text-tertiary/60 active:bg-black/5 transition-colors duration-150"
                                tabIndex={-1}
                            >
                                {showPassword ? (
                                    <EyeOff className="w-[18px] h-[18px]"/>
                                ) : (
                                    <Eye className="w-[18px] h-[18px]"/>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Error message */}
                    {(errors.username || errors.password) && (
                        <div
                            className="mb-4"
                            style={{animation: "login-fade-in 0.2s ease both"}}
                        >
                            <p className="text-[13px] text-danger text-center">
                                {errors.username?.message || errors.password?.message}
                            </p>
                        </div>
                    )}

                    {/* Submit */}
                    <Button
                        type="submit"
                        className="w-full h-14 text-[16px] font-semibold rounded-2xl"
                        size="lg"
                        loading={isSubmitting}
                    >
                        {!isSubmitting && (
                            <>
                                Sign in
                                <ArrowRight className="w-5 h-5 ml-1"/>
                            </>
                        )}
                        {isSubmitting && "Signing in..."}
                    </Button>
                </form>

                {/* Footer */}
                <p
                    className="absolute bottom-8 text-[11px] text-text-tertiary/40 tracking-wider uppercase"
                    style={{animation: "login-fade-in 0.5s ease 0.4s both"}}
                >
                    Shantajor
                </p>
            </div>

            {/* Inline keyframes */}
            <style>{`
        @keyframes login-fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes login-slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
}