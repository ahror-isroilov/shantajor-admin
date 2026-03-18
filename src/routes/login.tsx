import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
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
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  if (isAuthenticated) {
    navigate({ to: "/" });
    return null;
  }

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<LoginRequest>({
    resolver: zodResolver(LoginRequestSchema),
  });

  const onSubmit = async (data: LoginRequest) => {
    try {
      await login(data);
      toast.success("Welcome back!");
      navigate({ to: "/" });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.status === 401 || err.status === 405) {
          setError("password", { message: "Invalid username or password" });
        } else {
          toast.error(err.message);
        }
      }
    }
  };

  return (
    <div className="min-h-dvh bg-surface relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-20 right-0 w-64 h-64 bg-primary-100/30 rounded-full blur-[80px]" />
        <div className="absolute bottom-32 -left-20 w-72 h-72 bg-primary-50/40 rounded-full blur-[80px]" />
      </div>

      {/*
        Content — uses pt-[28vh] instead of flex justify-center.
        This keeps the form anchored to a fixed vertical position
        so the keyboard opening doesn't cause the content to jump.
        The scroll container handles the rest naturally.
      */}
      <div className="relative min-h-dvh overflow-y-auto px-8 pt-[28vh] pb-12">
        <div className="flex flex-col items-center">
          {/* App icon */}
          <div
            className="w-[72px] h-[72px] rounded-[22px] bg-primary-500 flex items-center justify-center shadow-lg shadow-primary-500/25 mb-8"
            style={{ animation: "login-fade-in 0.5s ease both" }}
          >
            <svg
              viewBox="0 0 32 32"
              className="w-11 h-11"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 6C12 10 10 14 10 17a6 6 0 0012 0c0-3-2-7-6-11z"
                fill="white"
                opacity="0.95"
              />
              <circle cx="14" cy="17" r="1.2" fill="#F97316" />
              <circle cx="18" cy="17" r="1.2" fill="#F97316" />
              <path
                d="M13.5 20.5Q16 22 18.5 20.5"
                stroke="#F97316"
                strokeWidth="1"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          {/* Title */}
          <h1
            className="text-[22px] font-semibold tracking-tight font-display"
            style={{ animation: "login-fade-in 0.5s ease 0.1s both" }}
          >
            Shantajor
          </h1>
          <p
            className="text-[13px] text-text-tertiary mt-1 mb-10"
            style={{ animation: "login-fade-in 0.5s ease 0.15s both" }}
          >
            Sign in to continue
          </p>

          {/* Form */}
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="w-full max-w-[280px]"
            style={{ animation: "login-slide-up 0.5s ease 0.2s both" }}
          >
            {/* Grouped iOS-style inputs */}
            <div className="rounded-2xl border border-black/[0.08] bg-white/60 backdrop-blur-sm overflow-hidden mb-4">
              {/* Username */}
              <input
                placeholder="Username"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className="w-full bg-transparent px-4 h-12 text-[15px] placeholder:text-text-tertiary focus:outline-none focus:bg-white/30 transition-colors duration-200"
                {...register("username")}
              />

              <div className="h-px bg-black/[0.06] mx-4" />

              {/* Password */}
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  autoComplete="current-password"
                  className="w-full bg-transparent px-4 h-12 pr-12 placeholder:text-text-tertiary placeholder:text-[15px] focus:outline-none focus:bg-white/30 transition-colors duration-200"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-full text-text-tertiary/60 active:bg-black/5 transition-colors duration-150"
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

            {/* Error message */}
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

            {/* Submit */}
            <Button
              type="submit"
              className="w-full h-12 text-[15px] font-semibold rounded-2xl"
              size="lg"
              loading={isSubmitting}
            >
              {!isSubmitting && (
                <>
                  Sign in
                  <ArrowRight className="w-4 h-4 ml-1" />
                </>
              )}
              {isSubmitting && "Signing in..."}
            </Button>
          </form>

          {/* Footer */}
          <p
            className="text-[11px] text-text-tertiary/40 tracking-wider uppercase mt-12"
            style={{ animation: "login-fade-in 0.5s ease 0.4s both" }}
          >
            Shantajor
          </p>
        </div>
      </div>

      {/* Inline keyframes — scoped to login page */}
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
