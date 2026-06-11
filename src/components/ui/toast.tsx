import { type ReactNode } from "react";
import { toast as sonnerToast } from "sonner";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Zyrak Toast (design system §10.4, §10.10).
 * Brief, non-blocking feedback — "Saqlandi ✓", errors, info. Built on the
 * existing `sonner` host so current `toast(...)` calls are untouched; use
 * `zyrakToast.success(...)` to render this styled, design-system variant.
 *
 *   zyrakToast.success("Saqlandi");
 *   zyrakToast.error("Xatolik yuz berdi", { description: "Qayta urinib ko'ring" });
 */
type ToastVariant = "success" | "error" | "warning" | "info";

interface ToastProps {
  variant?: ToastVariant;
  title: ReactNode;
  description?: ReactNode;
  /** Render a dismiss affordance (wired by the helper). */
  onClose?: () => void;
}

const variantConfig: Record<
  ToastVariant,
  { icon: typeof CheckCircle2; iconClass: string; tintClass: string }
> = {
  success: { icon: CheckCircle2, iconClass: "text-zk-success", tintClass: "bg-zk-success-tint" },
  error: { icon: XCircle, iconClass: "text-zk-danger", tintClass: "bg-zk-danger-tint" },
  warning: { icon: AlertTriangle, iconClass: "text-zk-warning", tintClass: "bg-zk-warning-tint" },
  info: { icon: Info, iconClass: "text-zk-accent", tintClass: "bg-zk-accent-tint" },
};

export function Toast({ variant = "info", title, description, onClose }: ToastProps) {
  const { icon: Icon, iconClass, tintClass } = variantConfig[variant];
  return (
    <div
      className={cn(
        "flex items-start gap-3 w-full max-w-sm p-3.5 pr-3",
        "bg-zk-elevated border border-zk-border rounded-zk-md shadow-[var(--elevation-md)]",
      )}
      role="status"
    >
      <div
        className={cn(
          "w-8 h-8 rounded-zk-sm flex items-center justify-center shrink-0",
          tintClass,
        )}
      >
        <Icon className={cn("w-4.5 h-4.5", iconClass)} />
      </div>
      <div className="flex-1 min-w-0 pt-0.5">
        <p className="text-zk-body-md text-zk leading-snug">{title}</p>
        {description && (
          <p className="text-zk-caption text-zk-secondary mt-0.5 leading-snug">
            {description}
          </p>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Yopish"
          className="w-7 h-7 -mt-0.5 shrink-0 flex items-center justify-center rounded-full text-zk-tertiary hover:text-zk hover:bg-black/5 dark:hover:bg-white/10 zk-focus-ring"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

interface ZyrakToastOptions {
  description?: ReactNode;
  /** Auto-dismiss in ms. Defaults to 2000 (design system: ~2s). */
  duration?: number;
  /** Show a manual dismiss button (defaults off for success). */
  dismissible?: boolean;
}

function show(variant: ToastVariant, title: ReactNode, opts: ZyrakToastOptions = {}) {
  const { description, duration = 2000, dismissible } = opts;
  return sonnerToast.custom(
    (id) => (
      <Toast
        variant={variant}
        title={title}
        description={description}
        onClose={dismissible ? () => sonnerToast.dismiss(id) : undefined}
      />
    ),
    { duration },
  );
}

export const zyrakToast = {
  success: (title: ReactNode, opts?: ZyrakToastOptions) => show("success", title, opts),
  error: (title: ReactNode, opts?: ZyrakToastOptions) =>
    show("error", title, { duration: 3500, dismissible: true, ...opts }),
  warning: (title: ReactNode, opts?: ZyrakToastOptions) =>
    show("warning", title, { duration: 3500, dismissible: true, ...opts }),
  info: (title: ReactNode, opts?: ZyrakToastOptions) => show("info", title, opts),
};
