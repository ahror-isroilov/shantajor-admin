import { useState, useEffect, useRef, useCallback } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    ArrowLeft, Bot, Trash2, Settings, BookOpen,
    Users2, Plus, X, Save, Pencil, Loader2, ChevronDown, RefreshCw,
    Scroll,
} from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import {
    BotGroupCard, AddGroupDialog, OnboardingStatusBadge,
    PersonaDisplay, PersonaPicker,
} from "@/components/bots";
import {
    useBotDetail, useUpdateBot, useDeleteBot, useVerifyBot,
    useBotStyles, useUpdateBotConfig, useBotKnowledgeSummary,
    useInfiniteKnowledge, useUpsertKnowledge, useDeleteKnowledge,
} from "@/hooks";
import { UpdateBotSchema, BotConfigSchema, UpsertKnowledgeSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";
import { useTranslation } from "react-i18next";
import type {
    UpdateBot, BotConfig, UpsertKnowledge, VerifyBotResponse,
    KnowledgeItem, KnowledgeCategory,
} from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/$botId")({
    component: BotDetailPage,
});

// ── Tab definition ────────────────────────────────────────────────────────────

type TabId = "persona" | "config" | "knowledge" | "group";

const TABS: { id: TabId; labelKey: string; icon: React.ElementType }[] = [
    { id: "persona",   labelKey: "bots.detail.tabs.persona",   icon: Bot },
    { id: "config",    labelKey: "bots.detail.tabs.config",    icon: Settings },
    { id: "knowledge", labelKey: "bots.detail.tabs.knowledge", icon: BookOpen },
    { id: "group",     labelKey: "bots.detail.tabs.group",     icon: Users2 },
];

// ── Persona tab ───────────────────────────────────────────────────────────────

function PersonaTab({
                        bot,
                    }: {
    bot: NonNullable<ReturnType<typeof useBotDetail>["data"]>;
}) {
    const { t } = useTranslation();
    const updateBot = useUpdateBot(bot.id);
    const updateConfig = useUpdateBotConfig(bot.id);
    const { data: styles = [] } = useBotStyles(bot.personaTemplate);
    const [editing, setEditing] = useState(false);

    const { control, handleSubmit, reset, formState: { errors } } =
        useForm<UpdateBot>({ resolver: zodResolver(UpdateBotSchema) });

    const { register, handleSubmit: handleStyleSubmit, watch, formState: { isDirty: isStyleDirty } } =
        useForm<Pick<BotConfig, "communicationStyle">>({
            defaultValues: { communicationStyle: bot.communicationStyle ?? null },
        });

    const handleSave = (data: UpdateBot) => {
        updateBot.mutate(data, { onSuccess: () => setEditing(false) });
    };

    return (
        <div className="space-y-4 animate-in">
            {/* Persona card */}
            <Card>
                {!editing && (
                    <div className="flex items-center justify-between mb-4">
                        <CardTitle>{t("bots.detail.persona.title")}</CardTitle>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => { reset({ personaTemplate: bot.personaTemplate }); setEditing(true); }}
                        >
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
                                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
                                    {t("bots.detail.persona.cancel")}
                                </Button>
                                <Button type="submit" size="sm" loading={updateBot.isPending}>
                                    {t("bots.detail.persona.save")}
                                </Button>
                            </div>
                        </div>
                        <Controller
                            name="personaTemplate"
                            control={control}
                            defaultValue={bot.personaTemplate}
                            render={({ field }) => (
                                <PersonaPicker
                                    value={field.value}
                                    onChange={field.onChange}
                                    error={errors.personaTemplate?.message}
                                />
                            )}
                        />
                    </form>
                ) : (
                    <PersonaDisplay persona={bot.personaTemplate} />
                )}
            </Card>

            {/* Communication style — directly below persona */}
            {styles.length > 0 && (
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
                                    <label
                                        key={s.value}
                                        className={cn(
                                            "flex items-center gap-2.5 rounded-2xl border-2 px-4 py-3 cursor-pointer transition-all duration-200 select-none",
                                            isActive
                                                ? "border-primary-300 bg-primary-50 dark:border-primary-500/50 dark:bg-primary-500/10"
                                                : "border-transparent bg-black/[0.03] dark:bg-white/[0.04] hover:bg-black/[0.05] dark:hover:bg-white/[0.06]",
                                        )}
                                    >
                                        <input type="radio" className="sr-only" value={s.value} {...register("communicationStyle")} />
                                        <span className={cn(
                                            "w-3.5 h-3.5 rounded-full border-2 shrink-0 transition-all duration-200",
                                            isActive ? "bg-primary-500 border-primary-500" : "border-black/20 dark:border-white/20 bg-white dark:bg-white/10",
                                        )} />
                                        <span className={cn("text-sm font-medium transition-colors", isActive ? "text-primary-700" : "text-text-secondary")}>
                      {t(`botDetail.commStyles.${s.value?.toLowerCase()}`, { defaultValue: s.displayName })}
                    </span>
                                    </label>
                                );
                            })}
                        </div>
                    </Card>
                </form>
            )}
        </div>
    );
}

// ── Config tab ────────────────────────────────────────────────────────────────

function ConfigTab({
                       bot,
                   }: {
    bot: NonNullable<ReturnType<typeof useBotDetail>["data"]>;
}) {
    const { t } = useTranslation();
    const updateConfig = useUpdateBotConfig(bot.id);

    const isBusinessPersona =
        bot.personaTemplate === "BUSINESS_ASSISTANT" ||
        bot.personaTemplate === "COMMUNITY_MANAGER";

    const { register, handleSubmit, formState: { isDirty } } =
        useForm<BotConfig>({
            resolver: zodResolver(BotConfigSchema),
            defaultValues: {
                communicationStyle: bot.communicationStyle ?? null,
                businessName: bot.businessName ?? "",
                businessDescription: bot.businessDescription ?? "",
                escalationContact: bot.escalationContact ?? "",
                customInstructions: bot.customInstructions ?? "",
            },
        });

    return (
        <form onSubmit={handleSubmit((d) => updateConfig.mutate(d))} className="space-y-4 animate-in">

            {/* Business details */}
            {isBusinessPersona && (
                <Card>
                    <CardTitle className="mb-4">{t("bots.detail.config.businessDetails")}</CardTitle>
                    <div className="space-y-3">
                        <Input
                            label={t("bots.detail.config.businessName")}
                            placeholder={t("bots.detail.config.businessNamePlaceholder")}
                            {...register("businessName")}
                        />
                        <Textarea
                            label={t("bots.detail.config.description")}
                            placeholder={t("bots.detail.config.descriptionPlaceholder")}
                            {...register("businessDescription")}
                        />
                        <Input
                            label={t("bots.detail.config.escalationContact")}
                            placeholder={t("bots.detail.config.escalationPlaceholder")}
                            hint={t("bots.detail.config.escalationHint")}
                            {...register("escalationContact")}
                        />
                    </div>
                </Card>
            )}

            {/* Custom instructions */}
            <Card>
                <CardTitle className="mb-1">{t("bots.detail.config.customInstructions")}</CardTitle>
                <p className="text-xs text-text-tertiary mb-4">
                    {t("bots.detail.config.customInstructionsNote")}
                </p>
                <Textarea
                    placeholder={t("bots.detail.config.customInstructionsPlaceholder")}
                    className="min-h-[96px]"
                    {...register("customInstructions")}
                />
            </Card>

            <div className="flex justify-end">
                <Button
                    type="submit"
                    loading={updateConfig.isPending}
                    disabled={!isDirty}
                >
                    <Save className="w-4 h-4" />
                    {t("bots.detail.config.saveChanges")}
                </Button>
            </div>
        </form>
    );
}

// ── Knowledge tab ─────────────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<KnowledgeCategory, string> = {
    PRODUCT: "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400",
    FAQ:     "bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400",
    POLICY:  "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400",
    HOURS:   "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    CONTACT: "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

const CATEGORY_ORDER: KnowledgeCategory[] = ["PRODUCT", "FAQ", "POLICY", "HOURS", "CONTACT"];

function KnowledgeFormDialog({
                                 botId,
                                 open,
                                 onClose,
                                 initial,
                                 defaultCategory,
                             }: {
    botId: number;
    open: boolean;
    onClose: () => void;
    initial?: KnowledgeItem;
    defaultCategory?: KnowledgeCategory;
}) {
    const { t } = useTranslation();
    const upsert = useUpsertKnowledge(botId);
    const { register, handleSubmit, reset, formState: { errors } } = useForm<UpsertKnowledge>({
        resolver: zodResolver(UpsertKnowledgeSchema),
        defaultValues: initial
            ? { category: initial.category, itemKey: initial.itemKey, itemValue: initial.itemValue }
            : { category: defaultCategory ?? "PRODUCT", itemKey: "", itemValue: "" },
    });

    // Reset form when dialog opens
    useEffect(() => {
        if (open) {
            reset(initial
                ? { category: initial.category, itemKey: initial.itemKey, itemValue: initial.itemValue }
                : { category: defaultCategory ?? "PRODUCT", itemKey: "", itemValue: "" });
        }
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    const onSubmit = (data: UpsertKnowledge) => {
        upsert.mutate(data, { onSuccess: onClose });
    };

    const isEditing = !!initial?.id;

    return (
        <Dialog open={open} onClose={onClose} panelClassName="animate-pop">
            <DialogHeader onClose={onClose}>
                <DialogTitle>{isEditing ? t("bots.detail.knowledge.editItem") : t("bots.detail.knowledge.addKnowledge")}</DialogTitle>
            </DialogHeader>
            <DialogBody className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-text-primary">{t("bots.detail.knowledge.category")}</label>
                        <div className="relative">
                            <select
                                className="w-full appearance-none rounded-xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] px-4 pr-10 py-2.5 text-sm text-text-primary focus-ring focus:border-primary-300"
                                {...register("category")}
                            >
                                {CATEGORY_ORDER.map((c) => (
                                    <option key={c} value={c}>{t(`bots.detail.knowledge.categories.${c}`)}</option>
                                ))}
                            </select>
                            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
                        </div>
                    </div>
                    <Input
                        label={t("bots.detail.knowledge.key")}
                        placeholder={t("bots.detail.knowledge.keyPlaceholder")}
                        error={errors.itemKey?.message}
                        {...register("itemKey")}
                    />
                </div>
                <Textarea
                    label={t("bots.detail.knowledge.value")}
                    placeholder={t("bots.detail.knowledge.valuePlaceholder")}
                    error={errors.itemValue?.message}
                    className="min-h-[80px]"
                    {...register("itemValue")}
                />
            </DialogBody>
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={onClose}>{t("common.cancel")}</Button>
                <Button
                    type="button"
                    loading={upsert.isPending}
                    onClick={handleSubmit(onSubmit)}
                >
                    <Save className="w-3.5 h-3.5" />
                    {isEditing ? t("bots.detail.knowledge.saveChanges") : t("bots.detail.knowledge.addItem")}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}

function KnowledgeTab({
                          bot,
                      }: {
    bot: NonNullable<ReturnType<typeof useBotDetail>["data"]>;
}) {
    const { t } = useTranslation();
    const [selectedCat, setSelectedCat] = useState<KnowledgeCategory>("PRODUCT");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<KnowledgeItem | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const { data: summary, isLoading: summaryLoading } = useBotKnowledgeSummary(bot.id);
    const {
        data,
        isLoading,
        isFetchingNextPage,
        hasNextPage,
        fetchNextPage,
    } = useInfiniteKnowledge(bot.id, selectedCat);
    const deleteItem = useDeleteKnowledge(bot.id);

    const items = data?.pages.flatMap((p) => p.content) ?? [];
    const totalElements = data?.pages[0]?.totalElements ?? 0;

    const countMap = (summary?.categories ?? []).reduce<Record<string, number>>(
        (acc, c) => { acc[c.category] = c.count; return acc; },
        {},
    );

    // Infinite scroll: fetch next page when near bottom of the scrollable list
    const handleScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 80 && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    const handleCatChange = (cat: KnowledgeCategory) => {
        setSelectedCat(cat);
        // Scroll back to top when switching categories
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
    };

    const openAdd = () => { setEditingItem(null); setDialogOpen(true); };
    const openEdit = (item: KnowledgeItem) => { setEditingItem(item); setDialogOpen(true); };
    const closeDialog = () => { setDialogOpen(false); setEditingItem(null); };

    return (
        <div className="space-y-4 animate-in">
            <Card>
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <CardTitle>{t("bots.detail.knowledge.title")}</CardTitle>
                        <p className="text-xs text-text-tertiary mt-0.5">
                            {summaryLoading ? t("bots.detail.knowledge.loading") : t("bots.detail.knowledge.totalItems", { count: summary?.totalItems ?? 0 })}
                        </p>
                    </div>
                    <Button size="sm" variant="secondary" onClick={openAdd}>
                        <Plus className="w-3.5 h-3.5" />
                        {t("bots.detail.knowledge.addItem")}
                    </Button>
                </div>

                {/* Category chips */}
                <div className="flex gap-1.5 flex-wrap mb-5">
                    {CATEGORY_ORDER.map((cat) => {
                        const count = countMap[cat] ?? 0;
                        const isActive = selectedCat === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => handleCatChange(cat)}
                                className={cn(
                                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                                    isActive
                                        ? `${CATEGORY_COLORS[cat]} ring-2 ring-current/25 shadow-sm`
                                        : "bg-black/[0.04] dark:bg-white/[0.05] text-text-tertiary hover:bg-black/[0.07] dark:hover:bg-white/[0.08] hover:text-text-secondary",
                                )}
                            >
                                {t(`bots.detail.knowledge.categories.${cat}`)}
                                <span className={cn(
                                    "min-w-[16px] text-center leading-none px-1 py-0.5 rounded-full text-[10px] font-bold",
                                    isActive ? "bg-white/40" : "bg-black/[0.06]",
                                )}>
                  {summaryLoading ? "·" : count}
                </span>
                            </button>
                        );
                    })}
                </div>

                {/* List */}
                {isLoading ? (
                    <div className="space-y-2">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="h-14 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="py-10 text-center">
                        <BookOpen className="w-8 h-8 text-text-tertiary mx-auto mb-2" />
                        <p className="text-sm text-text-tertiary">{t("bots.detail.knowledge.noItems", { category: t(`bots.detail.knowledge.categories.${selectedCat}`).toLowerCase() })}</p>
                        <button onClick={openAdd} className="mt-3 text-xs text-primary-500 font-semibold hover:underline">
                            {t("bots.detail.knowledge.addFirst")}
                        </button>
                    </div>
                ) : (
                    /* Scroll container */
                    <div className="relative rounded-2xl overflow-hidden -mt-2">
                        <div
                            ref={scrollRef}
                            className="overflow-y-auto scrollbar-none max-h-[360px] space-y-2"
                        >
                            {items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center gap-3 rounded-2xl px-4 py-3 bg-black/[0.025] dark:bg-white/[0.04] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] transition-colors"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-semibold text-text-primary truncate">{item.itemKey}</div>
                                        <div className="text-xs text-text-secondary mt-0.5 line-clamp-2">{item.itemValue}</div>
                                    </div>
                                    {/* Mobile-friendly pill action buttons */}
                                    <div className="flex gap-1.5 shrink-0">
                                        <button
                                            onClick={() => openEdit(item)}
                                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.05] hover:bg-primary-50 dark:hover:bg-primary-500/15 text-text-tertiary hover:text-primary-600 text-[11px] font-semibold transition-all active:scale-95"
                                        >
                                            <Pencil className="w-3 h-3" />
                                            <span className="hidden sm:inline">{t("common.edit")}</span>
                                        </button>
                                        <button
                                            onClick={() => deleteItem.mutate(item.id)}
                                            disabled={deleteItem.isPending}
                                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-black/[0.04] dark:bg-white/[0.05] hover:bg-red-50 dark:hover:bg-red-500/15 text-text-tertiary hover:text-red-500 text-[11px] font-semibold transition-all active:scale-95 disabled:opacity-40"
                                        >
                                            {deleteItem.isPending
                                                ? <Loader2 className="w-3 h-3 animate-spin" />
                                                : <X className="w-3 h-3" />}
                                            <span className="hidden sm:inline">{t("common.delete")}</span>
                                        </button>
                                    </div>
                                </div>
                            ))}

                            {isFetchingNextPage && (
                                <div className="flex items-center justify-center py-4">
                                    <Loader2 className="w-5 h-5 text-primary-400 animate-spin" />
                                </div>
                            )}

                            {!hasNextPage && items.length > 0 && (
                                <p className="text-center text-[11px] text-text-tertiary py-3">
                                    {t("bots.detail.knowledge.ofTotal", { shown: items.length, total: totalElements })}
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </Card>

            {/* Add / Edit dialog */}
            <KnowledgeFormDialog
                botId={bot.id}
                open={dialogOpen}
                onClose={closeDialog}
                initial={editingItem ?? undefined}
                defaultCategory={selectedCat}
            />
        </div>
    );
}

// ── Group tab ─────────────────────────────────────────────────────────────────

function GroupTab({
                      bot,
                  }: {
    bot: NonNullable<ReturnType<typeof useBotDetail>["data"]>;
}) {
    const { t } = useTranslation();
    const verifyBot = useVerifyBot(bot.id);
    const [addGroupOpen, setAddGroupOpen] = useState(false);

    const handleVerify = async (): Promise<VerifyBotResponse> => verifyBot.mutateAsync();

    return (
        <div className="space-y-4 animate-in">
            {bot.groupId == null ? (
                <Card>
                    <EmptyState
                        icon={<Users2 className="w-6 h-6" />}
                        title={t("bots.detail.group.noGroup")}
                        description={t("bots.detail.group.noGroupDesc")}
                        action={{ label: t("bots.detail.group.addToGroup"), onClick: () => setAddGroupOpen(true) }}
                    />
                </Card>
            ) : (
                <BotGroupCard
                    bot={bot}
                    onVerify={handleVerify}
                    verifying={verifyBot.isPending}
                />
            )}

            <AddGroupDialog
                open={addGroupOpen}
                onClose={() => setAddGroupOpen(false)}
                botId={bot.id}
                botUsername={bot.botUsername}
            />
        </div>
    );
}

// ── Insights tab ─────────────────────────────────────────────────────────────

// ── Main page ─────────────────────────────────────────────────────────────────

function BotDetailPage() {
    const { t} = useTranslation();
    const { botId: botIdStr } = Route.useParams();
    const botId = Number(botIdStr);
    const navigate = useNavigate();

    const { data: bot, isLoading } = useBotDetail(botId);
    const deleteBot = useDeleteBot();
    const { impact } = useHaptics();

    const [tab, setTab] = useState<TabId>("persona");
    const [deleteOpen, setDeleteOpen] = useState(false);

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

    const needsAttention =
        bot.onboardingStatus === "warning" || bot.onboardingStatus === "blocked";

    return (
        <div className="animate-in">
            {/* ── Compact mobile header ── */}
            <div className="lg:hidden mb-3">
                {/* Row 1: back + title + action */}
                <div className="flex items-center gap-2 mb-2">
                    <Link to="/bots">
                        <button className="p-1.5 -ml-1.5 rounded-xl text-text-tertiary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/6 transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                        </button>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <div className="text-base font-bold text-text-primary truncate leading-tight">@{bot.botUsername}</div>
                    </div>
                    <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                        <Trash2 className="w-3.5 h-3.5" />
                        {t("common.deactivate")}
                    </Button>
                </div>
                {/* Row 2: status badges */}
                <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant={bot.active ? "success" : "neutral"} dot>
                        {t(bot.active ? "bots.detail.botActive" : "bots.detail.botInactive")}
                    </Badge>
                    {bot.groupId != null && (
                        <OnboardingStatusBadge status={bot.onboardingStatus} />
                    )}
                </div>
            </div>

            {/* ── Desktop header ── */}
            <div className="hidden lg:block mb-4">
                <Link to="/bots">
                    <Button variant="ghost" size="sm"><ArrowLeft className="w-4 h-4" /> {t("bots.detail.backToBots")}</Button>
                </Link>
            </div>
            <div className="hidden lg:block">
                <PageHeader
                    title={`@${bot.botUsername}`}
                    description={bot.botName}
                    action={
                        <Button variant="danger" size="sm" onClick={() => setDeleteOpen(true)}>
                            <Trash2 className="w-4 h-4" /> {t("common.deactivate")}
                        </Button>
                    }
                />
                <div className="flex items-center gap-2 mb-5 flex-wrap">
                    <Badge variant={bot.active ? "success" : "neutral"} dot>
                        {t(bot.active ? "bots.detail.botActive" : "bots.detail.botInactive")}
                    </Badge>
                    {bot.groupId != null && (
                        <OnboardingStatusBadge status={bot.onboardingStatus} />
                    )}
                </div>
            </div>

            {/* Attention banner */}
            {bot.groupId != null && needsAttention && (
                <div className="flex items-center gap-3 p-3 rounded-2xl bg-warning-light dark:bg-warning/10 border border-yellow-200 dark:border-warning/20 mb-4 animate-in stagger-1">
                    <div>
                        <div className="text-sm font-medium text-yellow-800 dark:text-yellow-400">{t("bots.detail.groupNeedsAttention")}</div>
                        <div className="text-xs text-yellow-700 dark:text-yellow-500 mt-0.5">
                            {t("bots.detail.groupNeedsAttentionDesc")}
                        </div>
                    </div>
                </div>
            )}

            {/* Desktop: two-column layout; mobile: tab bar + single pane */}

            {/* ── Mobile tab bar ── */}
            <div className="lg:hidden">
                <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-4 animate-in stagger-1">
                    {TABS.map((tabItem) => (
                        <button
                            key={tabItem.id}
                            onClick={() => { impact(); setTab(tabItem.id); }}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-full text-sm font-medium transition-all duration-200",
                                tab === tabItem.id
                                    ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                                    : "text-text-tertiary hover:text-text-secondary",
                            )}
                        >
                            <tabItem.icon className="w-4 h-4" strokeWidth={tab === tabItem.id ? 2.2 : 1.8} />
                            <span className="hidden sm:inline">{t(tabItem.labelKey)}</span>
                        </button>
                    ))}
                </div>

                <div className="animate-in">
                    {tab === "persona"   && <PersonaTab   bot={bot} />}
                    {tab === "config"    && <ConfigTab    bot={bot} />}
                    {tab === "knowledge" && <KnowledgeTab bot={bot} />}
                    {tab === "group"     && <GroupTab     bot={bot} />}
                </div>
            </div>

            {/* ── Desktop two-column layout ── */}
            <div className="hidden lg:grid lg:grid-cols-[1fr_360px] lg:gap-6">
                {/* Left column: vertical tabs */}
                <div>
                    {/* Inline tab strip — horizontal, same pill style */}
                    <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] mb-6">
                        {TABS.map((tabItem) => (
                            <button
                                key={tabItem.id}
                                onClick={() => { impact(); setTab(tabItem.id); }}
                                className={cn(
                                    "flex items-center gap-2 py-2 px-4 rounded-full text-sm font-medium transition-all duration-200",
                                    tab === tabItem.id
                                        ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                                        : "text-text-tertiary hover:text-text-secondary",
                                )}
                            >
                                <tabItem.icon className="w-4 h-4" strokeWidth={tab === tabItem.id ? 2.2 : 1.8} />
                                {t(tabItem.labelKey)}
                            </button>
                        ))}
                    </div>

                    <div className="animate-in">
                        {tab === "persona"   && <PersonaTab   bot={bot} />}
                        {tab === "config"    && <ConfigTab    bot={bot} />}
                        {tab === "knowledge" && <KnowledgeTab bot={bot} />}
                        {tab === "group"     && <GroupTab     bot={bot} />}
                    </div>
                </div>

                {/* Right column: always-visible summary panel */}
                <div className="space-y-4">
                    {/* Bot identity card */}
                    <Card>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-2xl bg-primary-50 dark:bg-primary-500/15 flex items-center justify-center shrink-0">
                                <Bot className="w-6 h-6 text-primary-500" />
                            </div>
                            <div className="min-w-0">
                                <div className="text-sm font-bold text-text-primary truncate">
                                    @{bot.botUsername}
                                </div>
                                <div className="text-xs text-text-tertiary truncate">{bot.botName}</div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            {bot.groupTitle && (
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-text-tertiary">{t("bots.detail.groupLabel")}</span>
                                    <span className="text-text-secondary font-medium truncate ml-4 max-w-[160px]">
                    {bot.groupTitle}
                  </span>
                                </div>
                            )}
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-text-tertiary">{t("bots.detail.registered")}</span>
                                <span className="text-text-secondary">
                  {new Date(bot.registeredAt).toLocaleDateString()}
                </span>
                            </div>
                        </div>
                    </Card>

                    {/* Persona summary */}
                    <Card>
                        <CardTitle className="mb-3">{t("bots.detail.currentPersona")}</CardTitle>
                        <PersonaDisplay persona={bot.personaTemplate} />
                    </Card>

                    {/* Quick actions */}
                    <Card>
                        <CardTitle className="mb-3">{t("bots.detail.actions.title")}</CardTitle>
                        <div className="space-y-1">
                            <button
                                onClick={() => { impact(); setTab("group"); }}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-text-secondary hover:bg-black/5 hover:text-text-primary transition-colors"
                            >
                                <RefreshCw className="w-4 h-4 text-primary-400" />
                                {t("bots.detail.actions.recheckHealth")}
                            </button>
                            <button
                                onClick={() => { impact(); setTab("knowledge"); }}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-text-secondary hover:bg-black/5 hover:text-text-primary transition-colors"
                            >
                                <Scroll className="w-4 h-4 text-primary-400" />
                                {t("bots.detail.actions.manageKnowledge")}
                            </button>
                            <button
                                onClick={() => setDeleteOpen(true)}
                                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-danger hover:bg-danger-light transition-colors"
                            >
                                <Trash2 className="w-4 h-4" />
                                {t("bots.detail.actions.deactivateBot")}
                            </button>
                        </div>
                    </Card>
                </div>
            </div>

            {/* Delete dialog */}
            <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setDeleteOpen(false)}>
                    <DialogTitle>{t("bots.deleteConfirm.title")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-text-secondary">
                        {t("bots.deleteConfirm.desc", { username: bot.botUsername })}
                    </p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setDeleteOpen(false)}>Cancel</Button>
                    <Button
                        variant="danger"
                        loading={deleteBot.isPending}
                        onClick={() =>
                            deleteBot.mutate(botId, {
                                onSuccess: () => { setDeleteOpen(false); navigate({ to: "/bots" }); },
                            })
                        }
                    >
                        {t("bots.deleteConfirm.deleteBtn")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}