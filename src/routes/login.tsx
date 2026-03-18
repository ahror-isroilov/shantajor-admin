import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { LogIn, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { LoginRequestSchema } from "@/lib/schemas";
import type { LoginRequest } from "@/lib/types";
import { ApiRequestError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
        if (err.status === 401) {
          setError("password", { message: "Invalid username or password" });
        } else {
          toast.error(err.message);
        }
      }
    }
  };

  return (
    <div className="min-h-dvh bg-surface flex items-center justify-center p-6">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary-200/30 rounded-full blur-3xl" />
        <div className="absolute -bottom-48 -left-48 w-[500px] h-[500px] bg-primary-100/40 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm animate-in">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-primary-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
            <svg
              viewBox="0 0 32 32"
              className="w-7 h-7"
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
          <h1 className="text-2xl font-semibold tracking-tight font-display">
            Shantajor
          </h1>
        </div>

        {/* Login card */}
        <div className="bg-white/70 backdrop-blur-xl border border-white/50 rounded-2xl shadow-[var(--shadow-float)] p-7">
          <div className="text-center mb-6">
            <h2 className="text-lg font-semibold text-text-primary">
              Welcome back
            </h2>
            <p className="text-sm text-text-secondary mt-1">
              Sign in to your admin dashboard
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Username"
              placeholder="admin"
              autoComplete="username"
              error={errors.username?.message}
              {...register("username")}
            />

            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              autoComplete="current-password"
              error={errors.password?.message}
              iconRight={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="p-0.5 hover:text-text-primary transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              }
              {...register("password")}
            />

            <Button
              type="submit"
              className="w-full mt-2"
              size="lg"
              loading={isSubmitting}
            >
              {!isSubmitting && <LogIn className="w-4 h-4" />}
              Sign in
            </Button>
          </form>
        </div>

        <p className="text-center text-xs text-text-tertiary mt-6">
          Shantajor Admin Dashboard
        </p>
      </div>
    </div>
  );
}
