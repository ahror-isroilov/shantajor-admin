import { useState, useEffect, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Bot, ChevronRight, Shield } from "lucide-react";
import { Magnifier, LinkMinimalistic, ClockCircle } from "@solar-icons/react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RegisterBotSchema } from "@/lib/schemas";
import type { RegisterBot } from "@/lib/types";
import { useTranslation } from "react-i18next";
import { ApiRequestError } from "@/lib/api-client";
import { PersonaPicker, PERSONAS } from "./persona-picker";
import { useAuth } from "@/lib/auth";
import { useAdminUsers, useGetManagedCreationLink, usePollPendingBot } from "@/hooks";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import i18n from "@/lib/i18n";

const POLL_TIMEOUT_MS = 10 * 60 * 1000;

interface RegisterBotFormProps {
    onSubmit: (data: RegisterBot) => Promise<void>;
    onManagedSuccess?: (botId: number) => void | Promise<void>;
    loading?: boolean;
    error?: Error | null;
}

function StepStrip({ step, totalSteps }: { step: number; totalSteps: number }) {
    return (
        <div className="flex gap-1.5 mb-6">
            {Array.from({ length: totalSteps }).map((_, i) => (
                <div
                    key={i}
                    className={cn(
                        "h-1 rounded-full flex-1 transition-all duration-300",
                        i < step ? "bg-primary-400" : "bg-black/10 dark:bg-white/10",
                    )}
                />
            ))}
        </div>
    );
}

function OwnerAvatar({ name, selected }: { name: string; selected: boolean }) {
    const initials = name.slice(0, 2).toUpperCase();
    return (
        <div className={cn(
            "w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-all",
            selected
                ? "bg-primary-500 text-white"
                : "bg-primary-100 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400",
        )}>
            {initials}
        </div>
    );
}

function StepOwner({
                       value, onChange, onNext,
                   }: {
    value: number | null;
    onChange: (id: number | null) => void;
    onNext: () => void;
}) {
    const { t } = useTranslation();
    const [search, setSearch] = useState("");
    const { data, isLoading } = useAdminUsers({ size: 100 });

    const allOwners = (data?.content ?? []).filter((u) => u.role === "OWNER" && u.active);
    const owners = search.trim()
        ? allOwners.filter((u) =>
            u.username.toLowerCase().includes(search.toLowerCase()) ||
            (u.displayName ?? "").toLowerCase().includes(search.toLowerCase()),
        )
        : allOwners;

    return (
        <div className="space-y-5 animate-in">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-primary-50 dark:bg-primary-500/20 flex items-center justify-center shrink-0">
                    <Shield className="w-4 h-4 text-primary-500" />
                </div>
                <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-text-tertiary">
                        {t("registerBot.superAdminLabel")}
                    </div>
                    <div className="text-base font-bold text-text-primary leading-tight">
                        {t("registerBot.ownerStepTitle")}
                    </div>
                </div>
            </div>
            <p className="text-sm text-text-secondary leading-relaxed">{t("registerBot.ownerStepDesc")}</p>
            <div className="relative">
                <Magnifier weight="BoldDuotone" size={16}
                           className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
                <input
                    type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("registerBot.searchOwners")}
                    onKeyDown={(e) => e.key === "Enter" && e.preventDefault()}
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] text-sm text-text-primary placeholder:text-text-tertiary focus-ring focus:border-primary-300 outline-none"
                />
            </div>
            {isLoading ? (
                <div className="grid grid-cols-2 gap-2">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-20 rounded-2xl bg-black/[0.04] dark:bg-white/[0.06] animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto scrollbar-none rounded-2xl">
                    {owners.map((owner) => {
                        const oid = owner.ownerId ?? owner.id;
                        const selected = value === oid;
                        const displayName = owner.displayName || owner.username;
                        return (
                            <button key={owner.id} type="button" onClick={() => onChange(selected ? null : oid)}
                                    className={cn(
                                        "flex flex-col items-start gap-2 p-3 rounded-2xl border-2 text-left transition-all active:scale-[0.97]",
                                        selected
                                            ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10"
                                            : "border-transparent bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]",
                                    )}
                            >
                                <div className="flex items-center justify-between w-full">
                                    <OwnerAvatar name={owner.username} selected={selected} />
                                    {selected && (
                                        <div className="w-4 h-4 rounded-full bg-primary-500 flex items-center justify-center shrink-0">
                                            <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 w-full">
                                    <p className={cn("text-xs font-semibold truncate leading-tight",
                                        selected ? "text-primary-700 dark:text-primary-400" : "text-text-primary")}>
                                        {displayName}
                                    </p>
                                    <p className="text-[10px] text-text-tertiary truncate mt-0.5">@{owner.username}</p>
                                </div>
                            </button>
                        );
                    })}
                    {owners.length === 0 && (
                        <div className="col-span-2 text-sm text-text-tertiary text-center py-8">
                            {search ? t("registerBot.noOwnersFound") : t("registerBot.noOwners")}
                        </div>
                    )}
                </div>
            )}
            <div className="flex justify-end">
                <Button type="button" onClick={onNext} disabled={value === null}>
                    {t("registerBot.continue")} <ArrowRight className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}

type NativeFlowState = "idle" | "waiting" | "timeout" | "error";

function NativeTelegramPanel({ hasTelegramId, onSuccess }: {
    hasTelegramId: boolean;
    onSuccess: (botId: number) => void;
}) {
    const { t } = useTranslation();
    const getLink = useGetManagedCreationLink();
    const [state, setState] = useState<NativeFlowState>("idle");
    const [pendingId, setPendingId] = useState<string | null>(null);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const poll = usePollPendingBot(pendingId, state === "waiting");

    useEffect(() => {
        if (poll.data?.status === "ready" && poll.data.botId) {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            setPendingId(null);
            setState("idle");
            toast.success(i18n.t("registerBot.nativeSuccess"));
            onSuccess(poll.data.botId);
        }
    }, [poll.data, onSuccess]);

    const handleStart = async () => {
        try {
            const { link, pendingId: pid } = await getLink.mutateAsync();
            setPendingId(pid);
            setState("waiting");
            if (window.Telegram?.WebApp) {
                window.Telegram?.WebApp?.openTelegramLink?.(link);
            } else {
                window.open(link, "_blank");
            }
            timeoutRef.current = setTimeout(() => {
                setPendingId(null);
                setState("timeout");
            }, POLL_TIMEOUT_MS);
        } catch {
            setState("error");
        }
    };

    const handleCancel = () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        setPendingId(null);
        setState("idle");
    };

    if (!hasTelegramId) {
        return (
            <div className="rounded-3xl border border-amber-100 dark:border-amber-500/20 bg-amber-50 dark:bg-amber-500/10 p-4 flex items-start gap-3">
                <LinkMinimalistic size={18} weight="BoldDuotone" className="text-amber-500 shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">{t("registerBot.noTelegramLinked")}</p>
                    <p className="text-xs text-amber-600 dark:text-amber-500 mt-0.5 leading-relaxed">{t("registerBot.noTelegramLinkedDesc")}</p>
                    <button type="button" onClick={() => (window.location.href = "/profile")}
                            className="mt-2.5 text-xs font-bold text-amber-700 dark:text-amber-400 underline underline-offset-2">
                        {t("registerBot.connectTelegram")}
                    </button>
                </div>
            </div>
        );
    }

    if (state === "waiting") {
        return (
            <div className="rounded-3xl border border-primary-200 dark:border-primary-500/30 bg-primary-50 dark:bg-primary-500/10 p-5 space-y-4">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center shrink-0 text-xl">⏳</div>
                    <div>
                        <p className="text-sm font-bold text-text-primary">{t("registerBot.nativeWaiting")}</p>
                        <p className="text-xs text-text-secondary mt-0.5">{t("registerBot.nativeWaitingDesc")}</p>
                    </div>
                </div>
                <div className="flex items-center gap-1.5 py-1">
                    {[0, 1, 2].map(i => (
                        <div key={i} className="w-2 h-2 rounded-full bg-primary-400 animate-bounce"
                             style={{ animationDelay: `${i * 0.15}s` }} />
                    ))}
                </div>
                <Button type="button" variant="secondary" size="sm" onClick={handleCancel}>
                    {t("registerBot.nativeCancel")}
                </Button>
            </div>
        );
    }

    if (state === "timeout" || state === "error") {
        return (
            <div className="rounded-3xl border border-red-100 dark:border-red-500/20 bg-red-50 dark:bg-red-500/10 p-4 space-y-3">
                <div className="flex items-center gap-2.5">
                    <ClockCircle size={18} weight="BoldDuotone" className="text-red-500 shrink-0" />
                    <p className="text-sm font-semibold text-red-700 dark:text-red-400">{t("registerBot.nativeTimeout")}</p>
                </div>
                <Button type="button" size="sm" onClick={() => setState("idle")} loading={getLink.isPending}>
                    {t("registerBot.nativeRetry")}
                </Button>
            </div>
        );
    }

    return (
        <div className="rounded-3xl border border-border-subtle bg-black/[0.015] dark:bg-white/[0.025] p-5 space-y-4">
            <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center shrink-0 text-xl">🤖</div>
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-text-primary">{t("registerBot.nativePrimary")}</p>
                    <p className="text-xs text-text-secondary mt-1 leading-relaxed">{t("registerBot.nativePrimaryDesc")}</p>
                </div>
            </div>
            <Button type="button" onClick={handleStart} loading={getLink.isPending} className="w-full justify-center">
                {t("registerBot.nativeBtn")}
            </Button>
        </div>
    );
}

function StepToken({
                       register, error, onBack, showBack, onNext,
                   }: {
    register: ReturnType<typeof useForm<RegisterBot>>["register"];
    error?: string;
    onBack: () => void;
    showBack: boolean;
    onNext: () => void;
}) {
    const { t } = useTranslation();
    return (
        <div className="space-y-6 animate-in">
            <div className="flex items-center gap-3">
                {showBack && (
                    <button type="button" onClick={onBack}
                            className="w-9 h-9 rounded-2xl bg-black/5 dark:bg-white/[0.06] flex items-center justify-center hover:bg-black/10 transition-colors shrink-0">
                        <ArrowLeft className="w-4 h-4 text-text-secondary" />
                    </button>
                )}
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-2xl bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center shrink-0">
                        <Bot className="w-4 h-4 text-primary-500" />
                    </div>
                    <div>
                        <div className="text-[11px] font-bold uppercase tracking-widest text-text-tertiary">{t("registerBot.step1Label")}</div>
                        <div className="text-base font-bold text-text-primary leading-tight">{t("registerBot.step1Title")}</div>
                    </div>
                </div>
            </div>
            <Input label={t("bots_new.token")} placeholder="7890123456:AAF..." hint={t("bots_new.tokenHint")}
                   error={error} autoComplete="off" spellCheck={false}
                   onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); onNext(); } }}
                   {...register("plainToken")} />
            <div className="bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 rounded-2xl p-4">
                <div className="text-xs font-semibold text-primary-700 dark:text-primary-400 mb-2">{t("registerBot.howToGet")}</div>
                <ol className="space-y-1">
                    {[t("bots_new.step1"), t("bots_new.step2"), t("bots_new.step3")].map((s, i) => (
                        <li key={i} className="flex gap-2 text-xs text-primary-600 dark:text-primary-400">
                            <span className="font-bold shrink-0">{i + 1}.</span>
                            <span>{s}</span>
                        </li>
                    ))}
                </ol>
            </div>
            <div className="flex justify-end">
                <Button type="button" onClick={onNext}>
                    {t("registerBot.continue")} <ArrowRight className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}

function PersonaPreviewDots() {
    const { t } = useTranslation();
    const unlocked = PERSONAS.filter((p) => !p.locked);
    const dotColors = ["bg-primary-400", "bg-blue-500", "bg-emerald-400"];
    return (
        <div className="flex items-center gap-1.5">
            {unlocked.map((p, i) => (
                <span key={p.value} className={cn("w-2.5 h-2.5 rounded-full", dotColors[i])} />
            ))}
            <span className="text-xs text-text-tertiary ml-1">{t("registerBot.personasAvailable")}</span>
        </div>
    );
}

function PersonaIntroPanel({ onChoose }: { onChoose: () => void }) {
    const { t } = useTranslation();
    return (
        <div className="space-y-5 animate-in">
            <div className="rounded-3xl bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 p-5 space-y-3">
                <div>
                    <div className="text-base font-bold text-text-primary mb-1">{t("registerBot.personaIntroTitle")}</div>
                    <p className="text-sm text-text-secondary leading-relaxed">{t("registerBot.personaIntroDesc")}</p>
                </div>
                <PersonaPreviewDots />
            </div>
            <div className="flex justify-end">
                <Button type="button" onClick={onChoose}>
                    {t("registerBot.choosePersona")} <ChevronRight className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}

function StepPersona({
                         control, error, onBack, loading, submitError,
                     }: {
    control: ReturnType<typeof useForm<RegisterBot>>["control"];
    error?: string;
    onBack: () => void;
    loading?: boolean;
    submitError?: Error | null;
}) {
    const { t } = useTranslation();
    const [pickerOpen, setPickerOpen] = useState(false);
    return (
        <div className="space-y-5 animate-in">
            <div className="flex items-center gap-3">
                <button type="button" onClick={pickerOpen ? () => setPickerOpen(false) : onBack}
                        className="w-9 h-9 rounded-2xl bg-black/5 dark:bg-white/[0.06] flex items-center justify-center hover:bg-black/10 transition-colors shrink-0">
                    <ArrowLeft className="w-4 h-4 text-text-secondary" />
                </button>
                <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-text-tertiary">{t("registerBot.step2Label")}</div>
                    <div className="text-base font-bold text-text-primary leading-tight">
                        {pickerOpen ? t("bots_new.pickPersona") : t("bots_new.aboutPersonas")}
                    </div>
                </div>
            </div>
            {!pickerOpen ? (
                <PersonaIntroPanel onChoose={() => setPickerOpen(true)} />
            ) : (
                <div className="space-y-5 animate-in">
                    <Controller name="personaTemplate" control={control}
                                render={({ field }) => (
                                    <PersonaPicker value={field.value} onChange={field.onChange} error={error} />
                                )} />
                    {submitError && !(submitError instanceof ApiRequestError) && (
                        <p className="text-sm text-danger px-1">{submitError.message}</p>
                    )}
                    <div className="flex justify-end">
                        <Button type="submit" loading={loading}>{t("registerBot.register")}</Button>
                    </div>
                </div>
            )}
        </div>
    );
}

export function RegisterBotForm({ onSubmit, onManagedSuccess, loading, error }: RegisterBotFormProps) {
    const { t } = useTranslation();
    const { isSuper, user } = useAuth();
    const [showTokenForm, setShowTokenForm] = useState(false);

    const hasTelegramId = !!user?.ownerId;

    const totalSteps = isSuper ? 3 : 2;
    const tokenStep   = isSuper ? 2 : 1;
    const personaStep = isSuper ? 3 : 2;
    const [step, setStep] = useState<number>(1);

    const {
        register, handleSubmit, control, trigger, setValue, watch, setError,
        formState: { errors },
    } = useForm<RegisterBot>({
        resolver: zodResolver(RegisterBotSchema),
        defaultValues: { personaTemplate: "BUSINESS_ASSISTANT", ownerId: null },
    });

    const ownerIdValue = watch("ownerId") ?? null;

    const handleNext = async () => {
        if (step === tokenStep) {
            const ok = await trigger("plainToken");
            if (ok) setStep(personaStep);
        } else {
            setStep((s) => s + 1);
        }
    };

    const handleFormSubmit = async (data: RegisterBot) => {
        try {
            await onSubmit(data);
        } catch (err) {
            if (err instanceof ApiRequestError) {
                if (err.fields) {
                    Object.entries(err.fields).forEach(([field, msg]) => {
                        setError(field as keyof RegisterBot, { message: msg });
                    });
                    if (err.fields.plainToken) setStep(tokenStep);
                } else if (err.status === 409 || err.status === 400) {
                    setError("plainToken", { message: err.message || t("bots_new.invalidToken") });
                    setStep(tokenStep);
                }
            }
        }
    };

    if (isSuper) {
        return (
            <Card>
                <StepStrip step={step} totalSteps={totalSteps} />
                <form onSubmit={handleSubmit(handleFormSubmit)}>
                    {step === 1 && (
                        <StepOwner value={ownerIdValue} onChange={(id) => setValue("ownerId", id)} onNext={handleNext} />
                    )}
                    {step === tokenStep && (
                        <StepToken register={register} error={errors.plainToken?.message}
                                   showBack={true} onBack={() => setStep(1)} onNext={handleNext} />
                    )}
                    {step === personaStep && (
                        <StepPersona control={control} error={errors.personaTemplate?.message}
                                     onBack={() => setStep(tokenStep)} loading={loading} submitError={error} />
                    )}
                </form>
            </Card>
        );
    }

    return (
        <Card>
            {showTokenForm ? (
                <>
                    <StepStrip step={step} totalSteps={totalSteps} />
                    <form onSubmit={handleSubmit(handleFormSubmit)}>
                        {step === tokenStep && (
                            <StepToken register={register} error={errors.plainToken?.message}
                                       showBack={false} onBack={() => setStep(1)} onNext={handleNext} />
                        )}
                        {step === personaStep && (
                            <StepPersona control={control} error={errors.personaTemplate?.message}
                                         onBack={() => setStep(tokenStep)} loading={loading} submitError={error} />
                        )}
                    </form>
                    <button type="button" onClick={() => setShowTokenForm(false)}
                            className="mt-4 flex items-center gap-1.5 text-xs text-text-tertiary hover:text-text-secondary transition-colors">
                        <ArrowLeft className="w-3 h-3" />
                        {t("registerBot.nativePrimary")}
                    </button>
                </>
            ) : (
                <div className="space-y-4">
                    <div className="mb-2">
                        <h2 className="text-base font-bold text-text-primary">{t("bots_new.title")}</h2>
                        <p className="text-xs text-text-secondary mt-0.5">{t("bots_new.description")}</p>
                    </div>
                    <NativeTelegramPanel hasTelegramId={hasTelegramId} onSuccess={(id) => onManagedSuccess?.(id)} />
                    <button type="button" onClick={() => setShowTokenForm(true)}
                            className="flex items-center gap-1.5 text-xs text-text-tertiary hover:text-text-secondary transition-colors px-1">
                        <ChevronRight className="w-3.5 h-3.5" />
                        {t("registerBot.advancedToken")}
                    </button>
                </div>
            )}
        </Card>
    );
}