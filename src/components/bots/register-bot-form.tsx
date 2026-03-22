import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, ArrowRight, Bot, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RegisterBotSchema } from "@/lib/schemas";
import type { RegisterBot } from "@/lib/types";
import { ApiRequestError } from "@/lib/api-client";
import { PersonaPicker, PERSONAS } from "./persona-picker";
import { cn } from "@/lib/utils";

interface RegisterBotFormProps {
    onSubmit: (data: RegisterBot) => Promise<void>;
    loading?: boolean;
    error?: Error | null;
}

// ── Step progress strip ───────────────────────────────────────────────────────

function StepStrip({ step }: { step: 1 | 2 }) {
    return (
        <div className="flex gap-1.5 mb-6">
            {[1, 2].map((s) => (
                <div
                    key={s}
                    className={cn(
                        "h-1 rounded-full flex-1 transition-all duration-300",
                        s <= step ? "bg-primary-400" : "bg-black/10",
                    )}
                />
            ))}
        </div>
    );
}

// ── Step 1: Token ─────────────────────────────────────────────────────────────

function StepToken({
                       register,
                       error,
                       onNext,
                   }: {
    register: ReturnType<typeof useForm<RegisterBot>>["register"];
    error?: string;
    onNext: () => void;
}) {
    return (
        <div className="space-y-6 animate-in">
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-primary-500" />
                </div>
                <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-text-tertiary">Step 1 of 2</div>
                    <div className="text-base font-bold text-text-primary leading-tight">Connect your bot</div>
                </div>
            </div>

            <Input
                label="Bot Token"
                placeholder="7890123456:AAF..."
                hint="Get this from @BotFather on Telegram → /newbot or /mybots"
                error={error}
                autoComplete="off"
                spellCheck={false}
                {...register("plainToken")}
            />

            <div className="bg-amber-50 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 rounded-2xl p-4">
                <div className="text-xs font-semibold text-amber-800 dark:text-amber-400 mb-2">How to get a bot token</div>
                <ol className="space-y-1">
                    {[
                        "Open Telegram and search for @BotFather",
                        "Send /newbot and follow the prompts",
                        "Copy the token BotFather gives you",
                    ].map((s, i) => (
                        <li key={i} className="flex gap-2 text-xs text-amber-700 dark:text-amber-400">
                            <span className="font-bold shrink-0">{i + 1}.</span>
                            <span>{s}</span>
                        </li>
                    ))}
                </ol>
            </div>

            <div className="flex justify-end">
                <Button type="button" onClick={onNext}>
                    Continue
                    <ArrowRight className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}

// ── Persona intro panel ───────────────────────────────────────────────────────

// Small preview of all 3 unlocked persona colours as coloured dots
function PersonaPreviewDots() {
    const unlocked = PERSONAS.filter((p) => !p.locked);
    const dotColors = ["bg-orange-400", "bg-blue-500", "bg-emerald-400"];
    return (
        <div className="flex items-center gap-1.5">
            {unlocked.map((p, i) => (
                <span key={p.value} className={cn("w-2.5 h-2.5 rounded-full", dotColors[i])} />
            ))}
            <span className="text-xs text-text-tertiary ml-1">3 personas available</span>
        </div>
    );
}

function PersonaIntroPanel({ onChoose }: { onChoose: () => void }) {
    return (
        <div className="space-y-5 animate-in">
            {/* Hero */}
            <div className="rounded-3xl bg-gradient-to-br from-primary-50 via-orange-50 to-amber-50 dark:from-white/[0.04] dark:via-white/[0.03] dark:to-transparent border border-orange-100 dark:border-white/[0.08] p-5 space-y-3">
                <div>
                    <div className="text-base font-bold text-text-primary mb-1">What is a Persona?</div>
                    <p className="text-sm text-text-secondary leading-relaxed">
                        A persona is your bot's core identity — the personality template that shapes{" "}
                        <span className="font-semibold text-text-primary">how it thinks, talks, and behaves</span>{" "}
                        in every group interaction. Think of it as hiring a specific type of person for a specific job.
                    </p>
                </div>
                <PersonaPreviewDots />
            </div>

            {/* CTA */}
            <div className="flex justify-end">
                <Button type="button" onClick={onChoose}>
                    Choose your persona
                    <ChevronRight className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}

// ── Step 2: Persona selection with inline expand ───────────────────────────────

function StepPersona({
                         control,
                         error,
                         onBack,
                         loading,
                         submitError,
                     }: {
    control: ReturnType<typeof useForm<RegisterBot>>["control"];
    error?: string;
    onBack: () => void;
    loading?: boolean;
    submitError?: Error | null;
}) {
    // false = show intro panel, true = show picker cards
    const [pickerOpen, setPickerOpen] = useState(false);

    return (
        <div className="space-y-5 animate-in">
            {/* Header */}
            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={pickerOpen ? () => setPickerOpen(false) : onBack}
                    className="w-9 h-9 rounded-2xl bg-black/5 flex items-center justify-center hover:bg-black/10 transition-colors shrink-0"
                >
                    <ArrowLeft className="w-4 h-4 text-text-secondary" />
                </button>
                <div>
                    <div className="text-[11px] font-bold uppercase tracking-widest text-text-tertiary">
                        Step 2 of 2
                    </div>
                    <div className="text-base font-bold text-text-primary leading-tight">
                        {pickerOpen ? "Pick your persona" : "About personas"}
                    </div>
                </div>
            </div>

            {/* Either intro or picker */}
            {!pickerOpen ? (
                <PersonaIntroPanel onChoose={() => setPickerOpen(true)} />
            ) : (
                <div className="space-y-5 animate-in">
                    <Controller
                        name="personaTemplate"
                        control={control}
                        render={({ field }) => (
                            <PersonaPicker
                                value={field.value}
                                onChange={field.onChange}
                                error={error}
                            />
                        )}
                    />

                    {submitError && !(submitError instanceof ApiRequestError) && (
                        <p className="text-sm text-danger px-1">{submitError.message}</p>
                    )}

                    <div className="flex justify-end">
                        <Button type="submit" loading={loading}>
                            Register Bot
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ── Root ──────────────────────────────────────────────────────────────────────

export function RegisterBotForm({ onSubmit, loading, error }: RegisterBotFormProps) {
    const [step, setStep] = useState<1 | 2>(1);

    const {
        register,
        handleSubmit,
        control,
        trigger,
        setError,
        formState: { errors },
    } = useForm<RegisterBot>({
        resolver: zodResolver(RegisterBotSchema),
        defaultValues: { personaTemplate: "SHANTAJOR" },
    });

    const handleNext = async () => {
        const ok = await trigger("plainToken");
        if (ok) setStep(2);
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
                    if (err.fields.plainToken) setStep(1);
                } else if (err.status === 409 || err.status === 400) {
                    setError("plainToken", { message: err.message || "Invalid bot token" });
                    setStep(1);
                }
            }
        }
    };

    return (
        <Card>
            <StepStrip step={step} />
            <form onSubmit={handleSubmit(handleFormSubmit)}>
                {step === 1 ? (
                    <StepToken
                        register={register}
                        error={errors.plainToken?.message}
                        onNext={handleNext}
                    />
                ) : (
                    <StepPersona
                        control={control}
                        error={errors.personaTemplate?.message}
                        onBack={() => setStep(1)}
                        loading={loading}
                        submitError={error}
                    />
                )}
            </form>
        </Card>
    );
}