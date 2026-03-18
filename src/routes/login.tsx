import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { useState, useEffect, useRef } from "react";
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
  const containerRef = useRef<HTMLDivElement>(null);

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

  // Smooth keyboard handling via VisualViewport API
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    let rafId = 0;
    let lastOffset = 0;

    const onResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const el = containerRef.current;
        if (!el) return;

        const keyboardHeight = window.innerHeight - vv.height;
        const offset = keyboardHeight > 100 ? Math.round(-keyboardHeight * 0.4) : 0;

        // Only update if changed to avoid unnecessary repaints
        if (offset !== lastOffset) {
          lastOffset = offset;
          el.style.transform = `translateY(${offset}px)`;
        }
      });
    };

    vv.addEventListener("resize", onResize);
    vv.addEventListener("scroll", onResize);
    return () => {
      cancelAnimationFrame(rafId);
      vv.removeEventListener("resize", onResize);
      vv.removeEventListener("scroll", onResize);
    };
  }, []);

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
    <div
      className="fixed inset-0 bg-surface overflow-hidden touch-none"
      onTouchMove={(e) => {
        // Prevent any scroll/bounce on the login page
        // except inside input fields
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
        <div className="absolute -top-20 right-0 w-64 h-64 bg-primary-100/30 rounded-full blur-[80px]" />
        <div className="absolute bottom-32 -left-20 w-72 h-72 bg-primary-50/40 rounded-full blur-[80px]" />
      </div>

      {/* Content — fixed position, smooth keyboard transform */}
      <div
        ref={containerRef}
        className="absolute inset-0 flex flex-col items-center justify-center px-8"
        style={{
          transition: "transform 0.35s cubic-bezier(0.32, 0.72, 0, 1)",
          willChange: "transform",
        }}
      >
        {/* Avatar photo */}
        <div
          className="w-[80px] h-[80px] rounded-[24px] overflow-hidden shadow-lg shadow-black/15 mb-8 ring-2 ring-white/60"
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

        {/* Footer — positioned at bottom */}
        <p
          className="absolute bottom-8 text-[11px] text-text-tertiary/40 tracking-wider uppercase"
          style={{ animation: "login-fade-in 0.5s ease 0.4s both" }}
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
