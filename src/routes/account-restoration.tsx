import { useState, useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { RotateCcw, ArrowLeft, Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { api } from "@/lib/api-client";
import i18n from "@/lib/i18n";

const LANGS = [
    { code: "uz", label: "O'z" },
    { code: "ru", label: "Ru" },
] as const;
type LangCode = typeof LANGS[number]["code"];

function LanguageToggle() {
    const { i18n: i18nHook } = useTranslation();
    const current = (i18nHook.language?.slice(0, 2) ?? "uz") as LangCode;
    return (
        <div className="flex gap-0.5 p-0.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
            {LANGS.map(({ code, label }) => (
                <button
                    key={code}
                    type="button"
                    onClick={() => i18n.changeLanguage(code)}
                    className={[
                        "px-2.5 py-0.5 rounded-full text-[11px] font-semibold transition-all duration-200",
                        current === code
                            ? "bg-white dark:bg-white/[0.15] text-text-primary shadow-sm"
                            : "text-text-tertiary hover:text-text-secondary",
                    ].join(" ")}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}

export const Route = createFileRoute("/account-restoration")({
    component: AccountRestorationPage,
});

const SESSION_KEY = "zyrak_pending_deletion";

interface PendingDeletion {
    username: string;
    scheduledDeleteAt: string;
}

function formatDate(iso: string) {
    try {
        return new Intl.DateTimeFormat(undefined, {
            year: "numeric", month: "long", day: "numeric",
        }).format(new Date(iso));
    } catch {
        return iso;
    }
}

function AccountRestorationPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [pending, setPending] = useState<PendingDeletion | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (!raw) { navigate({ to: "/login" }); return; }
        try { setPending(JSON.parse(raw) as PendingDeletion); }
        catch { navigate({ to: "/login" }); }
    }, [navigate]);

    const handleCancel = async () => {
        if (!pending) return;
        setLoading(true);
        setError(null);
        try {
            await api.post("admin/account/cancel-deletion", {
                json: { username: pending.username },
                headers: { Authorization: "" },
            });
            sessionStorage.removeItem(SESSION_KEY);
            toast.success(t("restoration.restored"));
            navigate({ to: "/login" });
        } catch {
            setError(t("restoration.cancelFailed"));
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        sessionStorage.removeItem(SESSION_KEY);
        navigate({ to: "/login" });
    };

    if (!pending) return null;

    return (
        <div className="relative min-h-[100dvh] bg-surface flex flex-col items-center px-8 overflow-x-hidden animate-slide-in-right">

            {/* Language toggle */}
            <div className="fixed top-4 right-4 z-20">
                <LanguageToggle />
            </div>

            {/* Background blobs — danger tint instead of primary */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute -top-20 right-0 w-48 h-48 bg-danger/[0.08] rounded-full blur-[60px]" />
                <div className="absolute bottom-32 -left-20 w-56 h-56 bg-danger/[0.06] rounded-full blur-[60px]" />
            </div>

            <div className="relative z-10 w-full max-w-[280px] flex flex-col items-center justify-center flex-1 py-12 animate-slide-in-right">

                {/* Icon — same size/rounding as login avatar */}
                <div
                    className="w-[80px] h-[80px] rounded-[24px] bg-danger/10 border border-danger/20 flex items-center justify-center mb-8 shrink-0 shadow-lg shadow-danger/10"
                >
                    {/* Hourglass / clock icon built from primitives */}
                    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" className="text-danger">
                        <path d="M9 6h18M9 30h18M11 6v5.5c0 3.866 3.134 7 7 7s7-3.134 7-7V6M11 30v-5.5c0-3.866 3.134-7 7-7s7 3.134 7 7V30" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
                        <circle cx="18" cy="23" r="2" fill="currentColor" opacity="0.5"/>
                    </svg>
                </div>

                {/* Title */}
                <h1
                    className="text-[22px] font-semibold tracking-tight font-display text-center shrink-0"
                >
                    {t("restoration.title")}
                </h1>

                {/* Username */}
                <p
                    className="text-[13px] text-text-tertiary mt-1 mb-8 shrink-0"
                >
                    @{pending.username}
                </p>

                {/* Info card — same style as login form container */}
                <div
                    className="w-full rounded-3xl border border-black/[0.08] dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.05] backdrop-blur-sm px-5 py-4 mb-5 shrink-0"
                >
                    <p className="text-[13px] text-text-secondary leading-relaxed text-center">
                        {t("restoration.description", { date: formatDate(pending.scheduledDeleteAt) })}
                    </p>
                    <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.07] flex items-center justify-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-danger/60 shrink-0" />
                        <p className="text-[12px] font-semibold text-danger text-center">
                            {t("restoration.deletesOn", { date: formatDate(pending.scheduledDeleteAt) })}
                        </p>
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div
                        className="w-full mb-4 shrink-0"
                    >
                        <p className="text-[13px] text-danger text-center">{error}</p>
                    </div>
                )}

                {/* Restore button — same h-14 rounded-2xl as login button */}
                <div
                    className="w-full shrink-0 space-y-3"
                >
                    <button
                        onClick={handleCancel}
                        disabled={loading}
                        className="w-full h-14 flex items-center justify-center gap-2 rounded-2xl bg-primary-500 hover:bg-primary-600 active:scale-[0.98] transition-all text-white text-[16px] font-semibold shadow-sm shadow-primary-500/25 disabled:opacity-60"
                    >
                        {loading
                            ? <Loader2 className="w-5 h-5 animate-spin" />
                            : <RotateCcw className="w-5 h-5" />
                        }
                        {loading ? t("restoration.restoring") : t("restoration.cancelDeletion")}
                    </button>

                    <button
                        onClick={handleBack}
                        disabled={loading}
                        className="w-full h-11 flex items-center justify-center gap-1.5 text-[14px] text-text-tertiary hover:text-text-secondary transition-colors disabled:opacity-60"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        {t("restoration.goBack")}
                    </button>
                </div>
            </div>

            {/* Footer */}
            <div className="shrink-0 pb-8">
                <p
                    className="text-[11px] text-text-tertiary/40 tracking-wider uppercase"
                >
                    Zyrak
                </p>
            </div>
        </div>
    );
}