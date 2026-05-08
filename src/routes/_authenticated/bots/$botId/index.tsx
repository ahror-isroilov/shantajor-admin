import { useState, useRef, useEffect } from "react";
import { NotebookMinimalistic, SettingsMinimalistic, SmileSquare, TrashBinMinimalistic, UsersGroupRounded } from "@solar-icons/react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    ArrowLeft, Bot,
    Users2, Save, RefreshCw,
    CheckCircle2, Circle, ArrowRight, X, Pencil, Sparkles,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { HintChip } from "@/components/ui/hint-chip";
import { Slider } from "@/components/ui/slider";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import {
    AddGroupDialog, FixStepsAccordion, OnboardingStatusBadge,
    PersonaDisplay, PersonaPicker,
} from "@/components/bots";
import {
    useBotDetail, useUpdateBot, useDeleteBot, useVerifyBot,
    useBotStyles, useUpdateBotConfig, useOptimizePersonaDescription, useGeneratePersona, useUpdateChitChatMode,
    useMySubscription,
} from "@/hooks";
import { useAuth } from "@/lib/auth";
import { UpdateBotSchema, BotConfigSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";
import { useTranslation } from "react-i18next";
import type { UpdateBot, BotConfig, VerifyBotResponse } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/$botId/")({
    component: BotDetailPage,
});

type TabId = "persona" | "group" | "settings";

const TABS: { id: TabId; labelKey: string; icon: React.ElementType; hintKey: string }[] = [
    { id: "persona",  labelKey: "bots.detail.tabs.persona", icon: SmileSquare,          hintKey: "hints.personaTab" },
    { id: "settings", labelKey: "bots.detail.tabs.config",  icon: SettingsMinimalistic, hintKey: "hints.configTab"  },
    { id: "group",    labelKey: "bots.detail.tabs.group",   icon: UsersGroupRounded,    hintKey: "hints.configTab"  },
];

function getHintDismissKey(username: string, botId: number) {
    return `zyrak_hint_dismissed_${username}_bot${botId}`;
}

function SectionLabel({ label }: { label: string }) {
    return <p className="text-[11px] font-semibold text-text-secondary uppercase tracking-widest px-1 mb-2">{label}</p>;
}

function ListGroup({ children }: { children: React.ReactNode }) {
    return (
        <div className="rounded-3xl overflow-hidden divide-y divide-black/[0.05] dark:divide-white/[0.06] bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.06] dark:border-white/[0.06]">
            {children}
        </div>
    );
}

function ListRow({ label, sublabel, right }: { label: string; sublabel?: string; right?: React.ReactNode }) {
    return (
        <div className="flex items-center gap-3 px-4 py-3">
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary leading-tight">{label}</p>
                {sublabel && <p className="text-[11px] text-text-tertiary mt-0.5 leading-tight">{sublabel}</p>}
            </div>
            {right && <div className="shrink-0">{right}</div>}
        </div>
    );
}

function BotSetupBanner({ bot, onDismiss }: {
    bot: { groupId: number | null; onboardingStatus: string };
    onDismiss: () => void;
}) {
    const { t } = useTranslation();
    const step1Done = true;
    const step2Done = bot.groupId != null;
    const step3Done = bot.onboardingStatus === "healthy";
    if (step3Done) return null;
    const steps = [
        { label: t("hints.setupStep1"), done: step1Done },
        { label: t("hints.setupStep2"), done: step2Done },
        { label: t("hints.setupStep3"), done: step3Done },
    ];
    return (
        <div className="relative px-4 py-3.5 rounded-2xl bg-primary-50 dark:bg-primary-500/10 border border-primary-100 dark:border-primary-500/20 mb-4 animate-in">
            <button onClick={onDismiss} className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center text-text-tertiary hover:bg-black/[0.06] dark:hover:bg-white/[0.08] transition-colors">
                <X className="w-3.5 h-3.5" />
            </button>
            <p className="text-xs font-semibold text-text-primary mb-1 pr-6">{t("hints.setupBannerTitle")}</p>
            <p className="text-xs text-text-secondary mb-3">{t("hints.setupBannerDesc")}</p>
            <div className="flex flex-col sm:flex-row gap-2">
                {steps.map((step, i) => (
                    <div key={i} className="flex items-center gap-2">
                        {step.done ? <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" /> : <Circle className="w-3.5 h-3.5 text-text-tertiary shrink-0" />}
                        <span className={cn("text-xs", step.done ? "text-text-tertiary line-through" : "text-text-primary font-medium")}>{step.label}</span>
                        {i < steps.length - 1 && <span className="hidden sm:block text-text-tertiary mx-1">·</span>}
                    </div>
                ))}
            </div>
        </div>
    );
}

function MagicParticle({ style }: { style: React.CSSProperties }) {
    return (
        <div className="absolute w-1.5 h-1.5 rounded-full pointer-events-none" style={{
            background: "radial-gradient(circle, #d946ef, #7c3aed)",
            animation: `magic-float-particle ${0.8 + Math.random() * 0.6}s ease-out forwards`,
            ...style,
        }} />
    );
}

function CustomPersonaEditor({ bot, onMagick }: {
    bot: NonNullable<ReturnType<typeof useBotDetail>["data"]>;
    onMagick?: (active: boolean) => void;
}) {
    const { t } = useTranslation();
    const { user } = useAuth();
    const { impact } = useHaptics();
    const isEnterprise = user?.plan === "ENTERPRISE";

    const [description, setDescription] = useState(bot.personaDescription ?? "");
    const [isEditing, setIsEditing] = useState(false);
    const [isMagicking, setIsMagicking] = useState(false);
    const [particles, setParticles] = useState<{ id: number; x: number; y: number }[]>([]);
    const [personaAgreed, setPersonaAgreed] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const particleIdRef = useRef(0);

    const optimize = useOptimizePersonaDescription(bot.id);
    const generate = useGeneratePersona(bot.id);

    const hasGenerated = !!(bot.personaIcon && bot.personaColor);
    const savedDescription = bot.personaDescription ?? "";
    const isDirty = description.trim() !== savedDescription.trim();
    const canSubmit = description.trim().length > 0 && isEnterprise && (!hasGenerated || isDirty) && personaAgreed;

    useEffect(() => {
        if (bot.personaDescription && !isEditing) setDescription(bot.personaDescription);
    }, [bot.personaDescription, isEditing]);

    const handleTapReadonly = () => {
        if (isMagicking) return;
        setIsEditing(true);
        setTimeout(() => {
            textareaRef.current?.focus();
            panelRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 50);
    };

    const handleOptimize = () => {
        if (!canSubmit || optimize.isPending || generate.isPending) return;
        impact("medium");
        optimize.mutate(description, { onSuccess: (res) => setDescription(res.optimizedDescription) });
    };

    const spawnParticles = () => {
        const panel = panelRef.current;
        if (!panel) return;
        const rect = panel.getBoundingClientRect();
        const newParticles = Array.from({ length: 12 }, () => ({
            id: particleIdRef.current++,
            x: Math.random() * rect.width,
            y: Math.random() * rect.height,
        }));
        setParticles((p) => [...p, ...newParticles]);
        setTimeout(() => {
            setParticles((p) => p.filter((pp) => !newParticles.find((np) => np.id === pp.id)));
        }, 1500);
    };

    const handleGenerate = () => {
        if (!canSubmit || generate.isPending) return;
        impact("heavy");
        setIsMagicking(true);
        setIsEditing(false);
        onMagick?.(true);
        spawnParticles();
        generate.mutate(description, {
            onSettled: () => {
                setTimeout(() => { setIsMagicking(false); onMagick?.(false); }, 800);
            },
        });
    };

    if (!isEnterprise) {
        return (
            <div className="rounded-3xl bg-violet-50 dark:bg-violet-500/10 border border-violet-100 dark:border-violet-500/20 p-5 space-y-2">
                <div className="flex items-center gap-2">
                    <span className="text-lg">✨</span>
                    <p className="text-sm font-semibold text-violet-700 dark:text-violet-400">{t("customPersona.enterpriseOnly")}</p>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed">{t("customPersona.enterpriseOnlyDesc")}</p>
            </div>
        );
    }

    // Persona name from description — first sentence or first 24 chars
    const personaName = (() => {
        if (!bot.personaDescription) return null;
        const first = bot.personaDescription.split(/[.!?]/)[0]?.trim();
        return first && first.length <= 32 ? first : bot.personaDescription.slice(0, 28).trimEnd() + "…";
    })();

    return (
        <div ref={panelRef} className={cn("relative space-y-3", isMagicking && "pointer-events-none")}>
            {/* Floating particles */}
            {particles.map((p) => (
                <MagicParticle key={p.id} style={{ left: p.x, top: p.y }} />
            ))}

            {/* Description text panel — full width, morphs between read and edit */}
            <div className={cn(
                "relative rounded-3xl border overflow-hidden w-full",
                isEditing
                    ? "border-primary-300 dark:border-primary-600 bg-white dark:bg-white/[0.04]"
                    : "border-border-subtle bg-black/[0.02] dark:bg-white/[0.03]",
                isMagicking && "border-violet-300 dark:border-violet-600",
            )}>
                {/* Label row */}
                <div className="flex items-center justify-between pt-3 px-4 pb-0">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-widest select-none">
                        {t("customPersona.descriptionLabel")}
                    </p>
                    {hasGenerated && !isMagicking && !isEditing && (
                        <div className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: bot.personaColor! }} />
                            <span className="text-[10px] font-medium truncate max-w-[120px]" style={{ color: bot.personaColor! }}>
                                {personaName ?? t("customPersona.generatedLabel")}
                            </span>
                        </div>
                    )}
                    {isMagicking && (
                        <RefreshCw className="w-3.5 h-3.5 text-violet-400 animate-spin shrink-0" />
                    )}
                </div>

                {/* Read-only content */}
                <div
                    className={cn("px-4 pt-2 transition-all duration-200 ease-out", isEditing ? "max-h-0 opacity-0 overflow-hidden pb-0" : "max-h-40 opacity-100 pb-4")}
                    onClick={handleTapReadonly}
                    style={{ cursor: isMagicking ? "default" : "text" }}
                >
                    {description
                        ? <p className="text-sm text-text-primary leading-relaxed">{description}</p>
                        : <p className="text-sm text-text-secondary">{t("customPersona.descriptionPlaceholder")}</p>
                    }
                    {!isMagicking && (
                        <p className="text-[10px] text-text-tertiary mt-2 flex items-center gap-1">
                            <Pencil className="w-2.5 h-2.5" />
                            {t("customPersona.tapToEdit")}
                        </p>
                    )}
                </div>

                {/* Editable textarea */}
                <div className={cn("transition-all duration-200 ease-out", isEditing ? "max-h-64 opacity-100 pb-10" : "max-h-0 opacity-0 overflow-hidden pointer-events-none")}>
                    <textarea
                        ref={textareaRef}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder={t("customPersona.descriptionPlaceholder")}
                        rows={6}
                        onBlur={() => setTimeout(() => setIsEditing(false), 150)}
                        className="w-full px-4 pt-1 text-sm text-text-primary placeholder:text-text-tertiary bg-transparent resize-none outline-none"
                    />
                </div>

                {/* Optimize button — bottom right, only when editing */}
                <div className={cn("absolute bottom-2 right-2 transition-all duration-150", isEditing ? "opacity-100 scale-100" : "opacity-0 scale-75 pointer-events-none")}>
                    <button
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={handleOptimize}
                        disabled={!description.trim() || optimize.isPending || generate.isPending}
                        title={t("customPersona.optimizeBtn")}
                        className="w-7 h-7 rounded-full flex items-center justify-center border border-black/[0.08] dark:border-white/[0.10] bg-white/80 dark:bg-black/40 backdrop-blur-sm disabled:opacity-30 active:scale-90"
                    >
                        {optimize.isPending
                            ? <RefreshCw className="w-3 h-3 text-violet-500 animate-spin" />
                            : <Sparkles className="w-3 h-3" style={{ color: "#a855f7" }} />
                        }
                    </button>
                </div>
            </div>

            {/* Responsibility checkbox */}
            <label className="flex items-start gap-2 cursor-pointer">
                <div
                    onClick={() => setPersonaAgreed(v => !v)}
                    className={cn(
                        "w-4 h-4 rounded-[4px] border-[1.5px] flex items-center justify-center shrink-0 mt-0.5 transition-all duration-150",
                        personaAgreed
                            ? "bg-violet-600 border-violet-600"
                            : "bg-transparent border-black/25 dark:border-white/25",
                    )}
                >
                    {personaAgreed && (
                        <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                            <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    )}
                </div>
                <span
                    className="text-[10px] text-text-tertiary leading-relaxed"
                    onClick={() => setPersonaAgreed(v => !v)}
                >
                    {t("customPersona.responsibilityText")}{" "}
                    <Link to={"/persona-policy" as any} className="text-violet-500 underline underline-offset-2" onClick={e => e.stopPropagation()}>
                        {t("customPersona.responsibilityLink")}
                    </Link>
                </span>
            </label>

            {/* Generate button */}
            <Button
                type="button"
                onClick={handleGenerate}
                loading={generate.isPending}
                disabled={!canSubmit || optimize.isPending || isMagicking}
                className="w-full"
                style={isMagicking ? {
                    background: "linear-gradient(90deg, #7c3aed, #d946ef, #7c3aed)",
                    backgroundSize: "200% 100%",
                    animation: "magic-shimmer 1s linear infinite",
                } : undefined}
            >
                <span>{isMagicking ? "🪄" : "✨"}</span>
                {hasGenerated ? t("customPersona.regenerateBtn") : t("customPersona.generateBtn")}
            </Button>

            {generate.isError && !isMagicking && (
                <p className="text-xs text-danger px-1">{t("customPersona.generateError")}</p>
            )}
        </div>
    );
}

function PersonaTab({ bot }: { bot: NonNullable<ReturnType<typeof useBotDetail>["data"]> }) {
    const { t } = useTranslation();
    const updateBot = useUpdateBot(bot.id);
    const updateConfig = useUpdateBotConfig(bot.id);
    const { data: styles = [] } = useBotStyles(bot.personaTemplate);
    const [editing, setEditing] = useState(false);
    const isCustom = bot.personaTemplate === "CUSTOM";
    const [isMagicking, setIsMagicking] = useState(false);

    const { control, handleSubmit, reset, formState: { errors } } =
        useForm<UpdateBot>({ resolver: zodResolver(UpdateBotSchema) });

    const { register, handleSubmit: handleStyleSubmit, watch, formState: { isDirty: isStyleDirty } } =
        useForm<Pick<BotConfig, "communicationStyle">>({ defaultValues: { communicationStyle: bot.communicationStyle ?? null } });

    const handleSave = (data: UpdateBot) => {
        updateBot.mutate(data, { onSuccess: () => setEditing(false) });
    };

    return (
        <div className="space-y-4 animate-in">
            <Card>
                {!editing && (
                    <div className="flex items-center justify-between mb-4">
                        <CardTitle>{t("bots.detail.persona.title")}</CardTitle>
                        <Button variant="ghost" size="sm" onClick={() => { reset({ personaTemplate: bot.personaTemplate }); setEditing(true); }}>
                            <Pencil className="w-3.5 h-3.5" />
                            {t("bots.detail.persona.change")}
                        </Button>
                    </div>
                )}
                {editing ? (
                    <form onSubmit={handleSubmit(handleSave)} className="space-y-4">
                        <div className="flex items-center justify-between mb-4 -mt-1">
                            <CardTitle>{t("bots.detail.persona.choosePersona")}</CardTitle>
                            <div className="flex gap-2">
                                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>{t("bots.detail.persona.cancel")}</Button>
                                <Button type="submit" size="sm" loading={updateBot.isPending}>{t("bots.detail.persona.save")}</Button>
                            </div>
                        </div>
                        <Controller
                            name="personaTemplate"
                            control={control}
                            defaultValue={bot.personaTemplate}
                            render={({ field }) => (
                                <PersonaPicker value={field.value} onChange={field.onChange} error={errors.personaTemplate?.message} />
                            )}
                        />
                    </form>
                ) : (
                    <PersonaDisplay
                        persona={bot.personaTemplate}
                        personaIcon={bot.personaIcon}
                        personaColor={bot.personaColor}
                        personaDescription={bot.personaDescription}
                    />
                )}
            </Card>

            {/* Custom persona AI editor */}
            {isCustom && !editing && (
                <div className="relative overflow-hidden rounded-[calc(var(--radius-card)+4px)]">
                    {/* Shimmer only on the parent wrapper */}
                    {isMagicking && (
                        <div className="absolute inset-0 z-10 pointer-events-none animate-magic-shimmer rounded-[calc(var(--radius-card)+4px)]" />
                    )}
                    <Card>
                        <CardTitle className="mb-4">{t("customPersona.editorTitle")}</CardTitle>
                        <CustomPersonaEditor bot={bot} onMagick={setIsMagicking} />
                    </Card>
                </div>
            )}

            {!isCustom && styles.length > 0 && (
                <form onSubmit={handleStyleSubmit((d) => updateConfig.mutate(d))}>
                    <Card>
                        <div className="flex items-center justify-between mb-4">
                            <CardTitle>{t("bots.detail.persona.commStyle")}</CardTitle>
                            {isStyleDirty && (
                                <Button type="submit" size="sm" loading={updateConfig.isPending}>
                                    <Save className="w-3.5 h-3.5" /> {t("bots.detail.persona.save")}
                                </Button>
                            )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            {styles.map((s) => {
                                const current = watch("communicationStyle");
                                const isActive = current === s.value;
                                return (
                                    <label key={s.value} className={cn(
                                        "flex items-center gap-2 rounded-2xl border-2 px-2.5 py-3 cursor-pointer transition-all duration-200 select-none",
                                        isActive ? "border-primary-300 bg-primary-50 dark:border-primary-500/50 dark:bg-primary-500/10" : "border-transparent bg-black/[0.03] dark:bg-white/[0.04]",
                                    )}>
                                        <input type="radio" className="sr-only" value={s.value} {...register("communicationStyle")} />
                                        <span className={cn("w-3.5 h-3.5 rounded-full border-2 shrink-0", isActive ? "bg-primary-500 border-primary-500" : "border-black/20 dark:border-white/20 bg-white dark:bg-white/10")} />
                                        <span className={cn("text-sm font-medium", isActive ? "text-primary-700 dark:text-primary-400" : "text-text-secondary")}>
                                            {t(`botDetail.commStyles.${s.value?.toLowerCase()}`, { defaultValue: s.displayName })}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </Card>
                </form>
            )}
            {/* Knowledge base — mobile only, desktop has dedicated sidebar panel */}
            {!editing && (
                <Link
                    to="/bots/$botId/knowledge"
                    params={{ botId: String(bot.id) }}
                    from="/bots/$botId/"
                    onClick={() => sessionStorage.setItem("nav_dir", "forward")}
                    className="lg:hidden flex items-center gap-3 px-1 py-2.5 active:opacity-60 transition-opacity">
                    <NotebookMinimalistic size={22} weight="BoldDuotone" className="text-primary-500 shrink-0" />
                    <span className="text-base font-semibold text-text-primary flex-1">{t("knowledgeSources.pageTitle")}</span>
                    <ArrowRight className="w-5 h-5 text-text-tertiary" />
                </Link>
            )}
        </div>
    );
}

function GroupTab({ bot }: { bot: NonNullable<ReturnType<typeof useBotDetail>["data"]> }) {
    const { t } = useTranslation();
    const { impact } = useHaptics();
    const verifyBot = useVerifyBot(bot.id);
    const [addGroupOpen, setAddGroupOpen] = useState(false);
    const [verifyResult, setVerifyResult] = useState<VerifyBotResponse | null>(null);

    const displayStatus = verifyResult?.status ?? bot.onboardingStatus;
    const fixSteps = verifyResult?.fixSteps ?? bot.fixSteps ?? [];
    const needsFix = displayStatus === "warning" || displayStatus === "blocked";

    const handleVerify = async () => {
        impact("medium");
        try { setVerifyResult(await verifyBot.mutateAsync()); } catch {}
    };

    const statusDot: Record<string, string> = {
        healthy: "bg-success", warning: "bg-warning", blocked: "bg-danger", pending: "bg-text-tertiary",
    };

    return (
        <div className="space-y-6 animate-in">
            <div>
                <SectionLabel label={t("bots.detail.tabs.group")} />
                {bot.groupId == null ? (
                    <ListGroup>
                        <button type="button" onClick={() => { impact("light"); setAddGroupOpen(true); }}
                                className="flex items-center gap-3 w-full px-4 py-3.5 text-left active:bg-black/[0.04] dark:active:bg-white/[0.05] transition-colors">
                            <Users2 className="w-4 h-4 text-text-tertiary shrink-0" />
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-text-primary">{t("bots.detail.group.noGroup")}</p>
                                <p className="text-[11px] text-text-tertiary">{t("bots.detail.group.addToGroup")}</p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-text-tertiary" />
                        </button>
                    </ListGroup>
                ) : (
                    <div className="space-y-3">
                        <ListGroup>
                            <ListRow
                                label={bot.groupTitle ?? `Group ${bot.groupId}`}
                                sublabel={bot.lastVerifiedAt ? `${t("groupDetail.lastCheckedDate")} ${new Date(bot.lastVerifiedAt).toLocaleDateString()}` : undefined}
                                right={
                                    <div className="flex items-center gap-2">
                                        <span className={cn("w-2 h-2 rounded-full", statusDot[displayStatus] ?? "bg-text-tertiary")} />
                                        <button type="button" onClick={handleVerify} disabled={verifyBot.isPending}
                                                className="flex items-center gap-1 text-xs font-semibold text-primary-600 dark:text-primary-400 disabled:opacity-40">
                                            <RefreshCw className={cn("w-3.5 h-3.5", verifyBot.isPending && "animate-spin")} />
                                            {t("groupDetail.recheckBtn")}
                                        </button>
                                    </div>
                                }
                            />
                        </ListGroup>
                        {needsFix && fixSteps.length > 0 && <FixStepsAccordion steps={fixSteps} />}
                    </div>
                )}
            </div>
            <AddGroupDialog open={addGroupOpen} onClose={() => setAddGroupOpen(false)} botId={bot.id} botUsername={bot.botUsername} />
        </div>
    );
}

function SettingsTab({ bot }: { bot: NonNullable<ReturnType<typeof useBotDetail>["data"]> }) {
    const { t } = useTranslation();
    const updateConfig = useUpdateBotConfig(bot.id);
    const updateChitChat = useUpdateChitChatMode(bot.id);
    const { data: sub } = useMySubscription();

    const isCustom = bot.personaTemplate === "CUSTOM";
    const isZyrak = bot.personaTemplate === "ZYRAK";
    const isBusinessPersona = bot.personaTemplate === "BUSINESS_ASSISTANT" || bot.personaTemplate === "COMMUNITY_MANAGER";
    const planAllowsDm = sub?.plan === "BUSINESS" || sub?.plan === "ENTERPRISE";
    const [dmEnabled, setDmEnabled] = useState<boolean>(bot.dmRepliesEnabled ?? false);

    const handleDmToggle = () => {
        if (!planAllowsDm) return;
        const next = !dmEnabled;
        setDmEnabled(next);
        updateConfig.mutate({ dmRepliesEnabled: next } as any);
    };

    const { register, handleSubmit, formState: { isDirty } } = useForm<BotConfig>({
        resolver: zodResolver(BotConfigSchema),
        defaultValues: {
            communicationStyle: bot.communicationStyle ?? null,
            businessName: bot.businessName ?? "",
            businessDescription: bot.businessDescription ?? "",
            escalationContact: bot.escalationContact ?? "",
            customInstructions: bot.customInstructions ?? "",
        },
    });

    const { control: chatControl, handleSubmit: handleChatSubmit, watch: watchChat, formState: { isDirty: isChatDirty } } =
        useForm<{ chitChatMode: boolean; responseRate: number }>({
            defaultValues: {
                chitChatMode: (bot as any).chitChatMode ?? false,
                responseRate: (bot as any).responseRate ?? 50,
            },
        });

    const chitChatMode = watchChat("chitChatMode");

    const onSubmit = (data: BotConfig) => updateConfig.mutate(data);
    const onChatSubmit = (data: { chitChatMode: boolean; responseRate: number }) => updateChitChat.mutate(data);

    return (
        <div className="space-y-6 animate-in">
            {/* Chit-chat mode toggle — CUSTOM only */}
            {isCustom && (
                <form onSubmit={handleChatSubmit(onChatSubmit)}>
                    <SectionLabel label={t("bots.detail.config.chatMode")} />
                    <ListGroup>
                        <div className="flex items-center gap-3 px-4 py-3.5">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-text-primary">{t("bots.detail.config.chitChatMode")}</p>
                                <p className="text-[11px] text-text-tertiary mt-0.5">
                                    {chitChatMode ? t("bots.detail.config.chitChatModeOnDesc") : t("bots.detail.config.chitChatModeOffDesc")}
                                </p>
                            </div>
                            <Controller
                                name="chitChatMode"
                                control={chatControl}
                                render={({ field }) => (
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={!!field.value}
                                        onClick={() => field.onChange(!field.value)}
                                        className={cn(
                                            "relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0",
                                            field.value ? "bg-primary-500" : "bg-black/20 dark:bg-white/20",
                                        )}
                                    >
                                        <span className={cn(
                                            "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200",
                                            field.value && "translate-x-5",
                                        )} />
                                    </button>
                                )}
                            />
                        </div>

                        {chitChatMode && (
                            <div className="px-4 py-3.5 border-t border-black/[0.05] dark:border-white/[0.06]">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm font-medium text-text-primary">{t("bots.detail.config.responseRate")}</p>
                                    <span className="text-sm font-semibold text-primary-500">{watchChat("responseRate")}%</span>
                                </div>
                                <Controller
                                    name="responseRate"
                                    control={chatControl}
                                    render={({ field }) => (
                                        <Slider
                                            value={typeof field.value === 'number' ? field.value : 50}
                                            onChange={field.onChange}
                                            min={0} max={100} step={5}
                                        />
                                    )}
                                />
                                <p className="text-[11px] text-text-tertiary mt-1.5">{t("bots.detail.config.responseRateDesc")}</p>
                            </div>
                        )}
                    </ListGroup>
                    {isChatDirty && (
                        <div className="flex justify-end mt-3">
                            <Button type="submit" size="sm" loading={updateChitChat.isPending}>
                                <Save className="w-4 h-4" /> {t("bots.detail.config.saveChanges")}
                            </Button>
                        </div>
                    )}
                </form>
            )}

            {/* DM Replies toggle — non-ZYRAK personas only */}
            {!isZyrak && (
                <div>
                    <SectionLabel label={t("registerBot.dmReplies")} />
                    <ListGroup>
                        <div className="flex items-center gap-3 px-4 py-3.5">
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-text-primary">{t("registerBot.dmReplies")}</p>
                                <p className="text-[11px] text-text-tertiary mt-0.5">{t("registerBot.dmRepliesDesc")}</p>
                                {!planAllowsDm && (
                                    <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 px-2 py-0.5 rounded-full">
                                        ⚡ {t("registerBot.dmRepliesPlanGate")}
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={dmEnabled}
                                onClick={handleDmToggle}
                                disabled={!planAllowsDm || updateConfig.isPending}
                                className={cn(
                                    "relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0",
                                    dmEnabled && planAllowsDm ? "bg-primary-500" : "bg-black/20 dark:bg-white/20",
                                    !planAllowsDm && "opacity-40 cursor-not-allowed",
                                )}
                            >
                                <span className={cn(
                                    "absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-200",
                                    dmEnabled && planAllowsDm && "translate-x-5",
                                )} />
                            </button>
                        </div>
                    </ListGroup>
                </div>
            )}

            {/* Business details */}
            {isBusinessPersona && (
                <form onSubmit={handleSubmit(onSubmit)}>
                    <SectionLabel label={t("bots.detail.config.businessDetails")} />
                    <div className="space-y-3">
                        <Input label={t("bots.detail.config.businessName")} placeholder={t("bots.detail.config.businessNamePlaceholder")} {...register("businessName")} />
                        <Textarea label={t("bots.detail.config.description")} placeholder={t("bots.detail.config.descriptionPlaceholder")} {...register("businessDescription")} />
                        <Input label={t("bots.detail.config.escalationContact")} placeholder={t("bots.detail.config.escalationPlaceholder")} hint={t("bots.detail.config.escalationHint")} {...register("escalationContact")} />
                        {isDirty && (
                            <div className="flex justify-end">
                                <Button type="submit" size="sm" loading={updateConfig.isPending}>
                                    <Save className="w-4 h-4" /> {t("bots.detail.config.saveChanges")}
                                </Button>
                            </div>
                        )}
                    </div>
                </form>
            )}

            {/* Custom instructions */}
            <form onSubmit={handleSubmit(onSubmit)}>
                <SectionLabel label={t("bots.detail.config.customInstructions")} />
                <p className="text-xs text-text-tertiary mb-3 px-1">{t("bots.detail.config.customInstructionsNote")}</p>
                <Textarea placeholder={t("bots.detail.config.customInstructionsPlaceholder")} className="min-h-[96px]" {...register("customInstructions")} />
                {isDirty && (
                    <div className="flex justify-end mt-4">
                        <Button type="submit" loading={updateConfig.isPending}>
                            <Save className="w-4 h-4" /> {t("bots.detail.config.saveChanges")}
                        </Button>
                    </div>
                )}
            </form>

        </div>
    );
}

function BotDetailPage() {
    const { t } = useTranslation();
    const { botId: botIdStr } = Route.useParams();
    const botId = Number(botIdStr);
    const navigate = useNavigate();
    const { user } = useAuth();

    const { data: bot, isLoading } = useBotDetail(botId);
    const deleteBot = useDeleteBot();
    const { impact } = useHaptics();

    const [tab, setTab] = useState<TabId>("persona");
    const [deleteOpen, setDeleteOpen] = useState(false);

    const hintKey = user ? getHintDismissKey(user.username, botId) : null;
    const [hintDismissed, setHintDismissed] = useState(() => {
        if (!hintKey) return true;
        try { return !!sessionStorage.getItem(hintKey); } catch { return false; }
    });

    const [enterClass] = useState(() => {
        const dir = sessionStorage.getItem("nav_dir");
        if (dir) sessionStorage.removeItem("nav_dir");
        return dir === "back" ? "animate-slide-in-left" : "animate-in";
    });

    const dismissHint = () => {
        setHintDismissed(true);
        if (hintKey) { try { sessionStorage.setItem(hintKey, "1"); } catch {} }
    };

    if (isLoading) {
        return (
            <div className="space-y-4 animate-in">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-64 w-full rounded-2xl" />
            </div>
        );
    }

    if (!bot) {
        return (
            <EmptyState
                icon={<Bot className="w-6 h-6" />}
                title={t("bots.detail.notFound")}
                description={t("bots.detail.notFoundDesc")}
                action={{ label: t("bots.detail.backToBots"), onClick: () => navigate({ to: "/bots" }) }}
            />
        );
    }

    const needsAttention = bot.onboardingStatus === "warning" || bot.onboardingStatus === "blocked";

    return (
        <div className={enterClass}>
            {/* Mobile header */}
            <div className="lg:hidden mb-3">
                <div className="flex items-center gap-2 mb-2">
                    <Link to="/bots">
                        <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary active:scale-90 transition-all shrink-0">
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <div className="text-base font-bold text-text-primary truncate leading-tight">@{bot.botUsername}</div>
                    </div>
                    <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                        <TrashBinMinimalistic size={14} weight="BoldDuotone" />
                        {t("common.deactivate")}
                    </Button>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={bot.active ? "success" : "neutral"} dot>
                        {t(bot.active ? "bots.detail.botActive" : "bots.detail.botInactive")}
                    </Badge>
                    {bot.groupId != null && <OnboardingStatusBadge status={bot.onboardingStatus} />}
                </div>
            </div>

            {/* Desktop header */}
            <div className="hidden lg:block mb-4">
                <Link to="/bots"><Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /> {t("bots.detail.backToBots")}</Button></Link>
            </div>
            <div className="hidden lg:block">
                <PageHeader
                    title={`@${bot.botUsername}`}
                    description={bot.botName}
                    action={<Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}><TrashBinMinimalistic size={16} weight="BoldDuotone" /> {t("common.deactivate")}</Button>}
                />
                <div className="flex items-center gap-2 mb-5 flex-wrap">
                    <Badge variant={bot.active ? "success" : "neutral"} dot>{t(bot.active ? "bots.detail.botActive" : "bots.detail.botInactive")}</Badge>
                    {bot.groupId != null && <OnboardingStatusBadge status={bot.onboardingStatus} />}
                </div>
            </div>

            {!hintDismissed && <BotSetupBanner bot={bot} onDismiss={dismissHint} />}

            {bot.groupId != null && needsAttention && (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-warning-light dark:bg-warning/10 border border-yellow-200 dark:border-warning/20 mb-4">
                    <div>
                        <div className="text-sm font-medium text-yellow-800 dark:text-yellow-400">{t("bots.detail.groupNeedsAttention")}</div>
                        <div className="text-xs text-yellow-700 dark:text-yellow-500 mt-0.5">{t("bots.detail.groupNeedsAttentionDesc")}</div>
                    </div>
                </div>
            )}

            {/* Mobile tab bar — Knowledge removed (now in PersonaTab) */}
            <div className="lg:hidden">
                <div className="flex p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-4 overflow-x-auto scrollbar-none">
                    {TABS.map((tabItem) => (
                        <button
                            key={tabItem.id}
                            onClick={() => { impact(); setTab(tabItem.id); }}
                            className={cn(
                                "flex flex-1 items-center justify-center gap-1.5 py-1.5 px-3 rounded-full text-sm font-medium transition-all duration-200 whitespace-nowrap",
                                tab === tabItem.id ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary",
                            )}
                        >
                            <tabItem.icon size={22} weight={tab === tabItem.id ? "BoldDuotone" : "LineDuotone"} className="shrink-0" />
                            {t(tabItem.labelKey)}
                        </button>
                    ))}
                </div>
                <div className="animate-in">
                    {tab === "persona"  && <PersonaTab  bot={bot} />}
                    {tab === "group"    && <GroupTab    bot={bot} />}
                    {tab === "settings" && <SettingsTab  bot={bot} />}
                </div>
            </div>

            {/* Desktop two-column */}
            <div className="hidden lg:grid lg:grid-cols-[1fr_360px] lg:gap-6">
                <div className="min-w-0 overflow-hidden">
                    <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-6 w-fit">
                        {TABS.map((tabItem) => (
                            <button
                                key={tabItem.id}
                                onClick={() => { impact(); setTab(tabItem.id); }}
                                className={cn(
                                    "flex items-center gap-2 py-2 px-5 rounded-full text-sm font-medium transition-all duration-200",
                                    tab === tabItem.id ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary" : "text-text-tertiary",
                                )}
                            >
                                <tabItem.icon size={22} weight={tab === tabItem.id ? "BoldDuotone" : "LineDuotone"} />
                                {t(tabItem.labelKey)}
                                {tab === tabItem.id && <HintChip text={t(tabItem.hintKey)} />}
                            </button>
                        ))}
                    </div>
                    <div className="animate-in">
                        {tab === "persona"  && <PersonaTab bot={bot} />}
                        {tab === "group"    && <GroupTab   bot={bot} />}
                        {tab === "settings" && <SettingsTab bot={bot} />}
                    </div>
                </div>

                {/* Right sidebar */}
                <div className="space-y-4">
                    <Card>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
                                <Bot className="w-6 h-6 text-primary-500" />
                            </div>
                            <div className="min-w-0">
                                <div className="text-sm font-bold text-text-primary truncate">@{bot.botUsername}</div>
                                <div className="text-xs text-text-tertiary truncate">{bot.botName}</div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-text-tertiary">{t("bots.detail.currentPersona")}</span>
                                <span className="text-xs font-semibold text-text-secondary">{bot.personaTemplate}</span>
                            </div>
                            {bot.groupTitle && (
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-text-tertiary">{t("bots.detail.groupLabel")}</span>
                                    <span className="text-text-secondary font-medium truncate ml-4 max-w-[160px]">{bot.groupTitle}</span>
                                </div>
                            )}
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-text-tertiary">{t("bots.detail.registered")}</span>
                                <span className="text-text-secondary">{new Date(bot.registeredAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </Card>

                    <Card>
                        <CardTitle className="mb-1">{t("knowledgeSources.pageTitle")}</CardTitle>
                        <p className="text-xs text-text-secondary mb-3">{t("knowledgeSources.sidebarDesc")}</p>
                        <Link to="/bots/$botId/knowledge" params={{ botId: String(bot.id) }} from="/bots/$botId/">
                            <button className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-primary-50 dark:bg-primary-500/10 text-primary-700 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-500/15 transition-colors">
                                <div className="flex items-center gap-2 text-sm font-semibold">
                                    <NotebookMinimalistic size={16} weight="BoldDuotone" />
                                    {t("knowledgeSources.manageBtn")}
                                </div>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </Link>
                    </Card>

                    <Card>
                        <CardTitle className="mb-3">{t("bots.detail.actions.title")}</CardTitle>
                        <button onClick={() => setDeleteOpen(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-danger hover:bg-danger-light transition-colors">
                            <TrashBinMinimalistic size={16} weight="BoldDuotone" />
                            {t("bots.detail.actions.deactivateBot")}
                        </button>
                    </Card>
                </div>
            </div>

            <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setDeleteOpen(false)}>
                    <DialogTitle>{t("bots.deleteConfirm.title")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-text-secondary">{t("bots.deleteConfirm.desc", { username: bot.botUsername })}</p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setDeleteOpen(false)}>{t("common.cancel")}</Button>
                    <Button variant="danger" loading={deleteBot.isPending}
                            onClick={() => deleteBot.mutate(botId, { onSuccess: () => { setDeleteOpen(false); navigate({ to: "/bots" }); } })}>
                        {t("bots.deleteConfirm.deleteBtn")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}