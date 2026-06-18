import { useState, useRef, useCallback, useEffect } from "react";
import {
    AddCircle, AltArrowDown, AltArrowLeft, Bolt, Book2, CheckCircle, ClockCircle,
    CloseCircle, Code, DangerCircle, Global, Notes, Restart, ServerMinimalistic,
    ThreeSquares, UploadMinimalistic,
} from "@solar-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { PullToRefresh } from "@/components/ui/pull-to-refresh";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input, Textarea } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { FilterChip } from "@/components/ui/filter-chip";
import { SwipeRow } from "@/components/ui/swipe-row";
import { zyrakToast } from "@/components/ui/toast";
import {
    Dialog, DialogHeader, DialogTitle, DialogBody, DialogFooter,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UpsertKnowledgeSchema } from "@/lib/schemas";
import {
    useBotDetail, useBotKnowledgeSummary,
    useInfiniteKnowledge, useUpsertKnowledge, useDeleteKnowledge,
    useStartImport, useImportJobStatus,
} from "@/hooks";
import { cn } from "@/lib/utils";
import { useHaptics } from "@/hooks/use-haptics";
import { useTranslation } from "react-i18next";
import { addDays, addMonths } from "date-fns";
import type { UpsertKnowledge, KnowledgeItem, KnowledgeCategory } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/$botId/knowledge")({
    component: KnowledgePage,
});

type KnowledgeSubNav = "entries" | "sources";

const CATEGORY_ORDER: KnowledgeCategory[] = ["PRODUCT", "FAQ", "POLICY", "HOURS", "CONTACT"];

/* ── Localization helpers (§10.9) ─────────────────────────────────────────────
   Knowledge values are free text owners type in. We never restructure the data,
   but at display time we normalize numbers to the Uzbek space-grouped format
   ("18,000 UZS" → "18 000 so'm") so prices read consistently across every item. */
function formatNumberGroups(text: string): string {
    return text.replace(/\d{1,3}(?:[ ,]\d{3})+(?!\d)|\d{4,}/g, (m) => {
        const digits = m.replace(/[ ,]/g, "");
        return digits.replace(/\B(?=(\d{3})+(?!\d))/g, " "); // space thousands separator
    });
}
function formatKnowledgeValue(text: string, lang: string): string {
    const out = formatNumberGroups(text);
    const som = lang.startsWith("ru") ? "сум" : "so'm";
    return out.replace(/\bUZS\b/gi, som);
}
function formatShortDate(d: Date): string {
    const p = (n: number) => String(n).padStart(2, "0");
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

function SectionLabel({ label }: { label: string }) {
    return <p className="zk-overline text-zk-tertiary px-1 mb-2">{label}</p>;
}

/* ───────────────────────────── Add / Edit form (§10.7) ──────────────────────── */
function KnowledgeFormDialog({
                                 botId, open, onClose, initial, defaultCategory,
                             }: {
    botId: number;
    open: boolean;
    onClose: () => void;
    initial?: KnowledgeItem;
    defaultCategory?: KnowledgeCategory;
}) {
    const { t } = useTranslation();
    const upsert = useUpsertKnowledge(botId);
    const [discardOpen, setDiscardOpen] = useState(false);

    const EXPIRY_OPTIONS = [
        { label: t("bots.detail.knowledge.expiry.never"), value: null as null | (() => string) },
        { label: "7 " + t("bots.detail.knowledge.expiry.days"), value: () => addDays(new Date(), 7).toISOString() },
        { label: "30 " + t("bots.detail.knowledge.expiry.days"), value: () => addDays(new Date(), 30).toISOString() },
        { label: "6 " + t("bots.detail.knowledge.expiry.months"), value: () => addMonths(new Date(), 6).toISOString() },
        { label: "12 " + t("bots.detail.knowledge.expiry.months"), value: () => addMonths(new Date(), 12).toISOString() },
    ];

    // null = untouched (keep the item's current expiry on edit; "never" on add)
    const [expiryIdx, setExpiryIdx] = useState<number | null>(null);

    const { register, handleSubmit, reset, formState: { errors, isDirty } } = useForm<UpsertKnowledge>({
        mode: "onBlur",
        resolver: zodResolver(UpsertKnowledgeSchema),
        defaultValues: initial
            ? { category: initial.category, itemKey: initial.itemKey, itemValue: initial.itemValue, expiresAt: initial.expiresAt ?? null }
            : { category: defaultCategory ?? "PRODUCT", itemKey: "", itemValue: "", expiresAt: null },
    });

    useEffect(() => {
        if (open) {
            reset(initial
                ? { category: initial.category, itemKey: initial.itemKey, itemValue: initial.itemValue, expiresAt: initial.expiresAt ?? null }
                : { category: defaultCategory ?? "PRODUCT", itemKey: "", itemValue: "", expiresAt: null });
            setExpiryIdx(null);
            setDiscardOpen(false);
        }
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    const dirty = isDirty || expiryIdx !== null;
    const effectiveExpiryIdx = expiryIdx ?? (initial?.expiresAt ? -1 : 0);

    const requestClose = () => {
        if (dirty) setDiscardOpen(true);
        else onClose();
    };

    const onSubmit = (data: UpsertKnowledge) => {
        let expiresAt: string | null;
        if (expiryIdx === null) {
            expiresAt = initial?.expiresAt ?? null;
        } else {
            const opt = EXPIRY_OPTIONS[expiryIdx];
            expiresAt = !opt || opt.value === null ? null : opt.value();
        }
        upsert.mutate({ ...data, expiresAt }, {
            onSuccess: () => {
                zyrakToast.success(t("toast.knowledgeSaved"));
                onClose();
            },
        });
    };

    return (
        <>
            <Dialog open={open} onClose={requestClose} panelClassName="animate-pop">
                <DialogHeader onClose={requestClose}>
                    <DialogTitle>
                        {initial?.id ? t("bots.detail.knowledge.editItem") : t("bots.detail.knowledge.addKnowledge")}
                    </DialogTitle>
                </DialogHeader>
                <DialogBody className="space-y-5">
                    {/* Section 1 — the entry itself */}
                    <div className="space-y-3">
                        <SectionLabel label={t("bots.detail.knowledge.sectionMain")} />
                        <div className="grid grid-cols-2 gap-2">
                            <div className="space-y-1.5">
                                <label className="block text-xs text-zk-tertiary px-1">
                                    {t("bots.detail.knowledge.category")}
                                </label>
                                <div className="relative">
                                    <select
                                        className="w-full appearance-none rounded-2xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] px-4 pr-10 py-2.5 text-sm text-text-primary focus-ring focus:border-primary-300"
                                        {...register("category")}
                                    >
                                        {CATEGORY_ORDER.map((c) => (
                                            <option key={c} value={c}>
                                                {t(`bots.detail.knowledge.categories.${c}`)}
                                            </option>
                                        ))}
                                    </select>
                                    <AltArrowDown size={16} className="text-text-tertiary absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>
                            <Input
                                label={t("bots.detail.knowledge.key")}
                                placeholder={t("bots.detail.knowledge.keyPlaceholder")}
                                error={errors.itemKey ? t("bots.detail.knowledge.keyRequired") : undefined}
                                {...register("itemKey")}
                            />
                        </div>
                        <Textarea
                            label={t("bots.detail.knowledge.value")}
                            placeholder={t("bots.detail.knowledge.valuePlaceholder")}
                            error={errors.itemValue ? t("bots.detail.knowledge.valueRequired") : undefined}
                            className="min-h-[88px]"
                            {...register("itemValue")}
                        />
                    </div>

                    {/* Section 2 — expiry */}
                    <div className="space-y-2.5">
                        <SectionLabel label={t("bots.detail.knowledge.expiry.label")} />
                        <div className="flex gap-1.5 flex-wrap">
                            {EXPIRY_OPTIONS.map((opt, i) => (
                                <FilterChip
                                    key={i}
                                    selected={effectiveExpiryIdx === i}
                                    onClick={() => setExpiryIdx(i)}
                                >
                                    {opt.label}
                                </FilterChip>
                            ))}
                        </div>
                        {effectiveExpiryIdx === -1 && initial?.expiresAt && (
                            <p className="text-xs text-zk-tertiary px-1 flex items-center gap-1">
                                <ClockCircle size={13} />
                                {t("bots.detail.knowledge.expiry.current", { date: formatShortDate(new Date(initial.expiresAt)) })}
                            </p>
                        )}
                    </div>
                </DialogBody>
                <DialogFooter>
                    <Button type="button" variant="ghost" onClick={requestClose} className="whitespace-nowrap">
                        {t("common.cancel")}
                    </Button>
                    <Button type="button" loading={upsert.isPending} onClick={handleSubmit(onSubmit)} className="flex-1 whitespace-nowrap">
                        {initial?.id ? t("bots.detail.knowledge.saveChanges") : t("bots.detail.knowledge.addItem")}
                    </Button>
                </DialogFooter>
            </Dialog>

            {/* Discard confirmation (§10.7 — never silently lose edits) */}
            <Dialog open={discardOpen} onClose={() => setDiscardOpen(false)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setDiscardOpen(false)}>
                    <DialogTitle>{t("bots.detail.knowledge.discardTitle")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-zk-secondary">{t("bots.detail.knowledge.discardDesc")}</p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setDiscardOpen(false)}>
                        {t("bots.detail.knowledge.keepEditing")}
                    </Button>
                    <Button variant="danger" onClick={() => { setDiscardOpen(false); onClose(); }}>
                        {t("bots.detail.knowledge.discard")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </>
    );
}

/* ───────────────────────────── Manual entries (Qo'llanma) ───────────────────── */
function ManualEntriesSection({ botId }: { botId: number }) {
    const { t, i18n } = useTranslation();
    const { impact } = useHaptics();
    const [selectedCat, setSelectedCat] = useState<KnowledgeCategory>("PRODUCT");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<KnowledgeItem | null>(null);
    const [deletingItem, setDeletingItem] = useState<KnowledgeItem | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const { data: summary, isLoading: summaryLoading } = useBotKnowledgeSummary(botId);
    const { data, isLoading, isError, isFetching, refetch, isFetchingNextPage, hasNextPage, fetchNextPage } =
        useInfiniteKnowledge(botId, selectedCat);
    const deleteItem = useDeleteKnowledge(botId);

    const items = data?.pages.flatMap((p) => p.content) ?? [];
    const countMap = (summary?.categories ?? []).reduce<Record<string, number>>(
        (acc, c) => { acc[c.category] = c.count; return acc; }, {},
    );
    const catCount = countMap[selectedCat] ?? 0;

    const handleScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;
        if (el.scrollHeight - el.scrollTop - el.clientHeight < 120 && hasNextPage && !isFetchingNextPage) {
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
        impact("light");
        setSelectedCat(cat);
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
    };

    const openAdd  = () => { setEditingItem(null); setDialogOpen(true); };
    const openEdit = (item: KnowledgeItem) => { setEditingItem(item); setDialogOpen(true); };
    const closeDialog = () => { setDialogOpen(false); setEditingItem(null); };

    const confirmDelete = () => {
        if (!deletingItem) return;
        const id = deletingItem.id;
        deleteItem.mutate(id, {
            onSuccess: () => zyrakToast.success(t("toast.knowledgeDeleted")),
        });
        setDeletingItem(null);
    };

    /* One item, one job (§10.6): key + formatted value + source meta-chip + expiry */
    const renderItem = (item: KnowledgeItem) => {
        const value = formatKnowledgeValue(item.itemValue, i18n.language);
        const hasExpiry = !!item.expiresAt;
        const expired = hasExpiry && new Date(item.expiresAt!) < new Date();
        const isMeta = item.source && item.source !== "MANUAL";

        return (
            <SwipeRow
                key={item.id}
                onTap={() => openEdit(item)}
                onRequestDelete={() => { impact("medium"); setDeletingItem(item); }}
                deleteLabel={t("common.delete")}
                disabled={deleteItem.isPending}
                className="border-b border-zk-border last:border-b-0"
            >
                <div className="flex items-start gap-3 px-4 py-3 min-h-[64px] lg:pr-12">
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 min-w-0">
                            <span className="text-zk-body-md text-zk truncate">{item.itemKey}</span>
                            {isMeta && (
                                <Badge variant="default" className="shrink-0">
                                    {t(`bots.detail.knowledge.sources.${item.source}`, { defaultValue: item.source })}
                                </Badge>
                            )}
                        </div>
                        <p className="text-zk-caption text-zk-tertiary truncate mt-0.5">{value}</p>
                    </div>
                    {hasExpiry && (
                        <Badge variant={expired ? "danger" : "warning"} className="shrink-0 mt-0.5">
                            <ClockCircle size={13} />
                            {formatShortDate(new Date(item.expiresAt!))}
                        </Badge>
                    )}
                </div>
            </SwipeRow>
        );
    };

    const renderList = () => {
        if (isLoading) {
            return (
                <div className="divide-y divide-zk-border">
                    {[0, 1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center gap-3 px-4 py-3 min-h-[64px]">
                            <div className="flex-1 space-y-2">
                                <Skeleton className="h-4 w-2/5" />
                                <Skeleton className="h-3 w-4/5" />
                            </div>
                            <Skeleton className="h-5 w-14 rounded-full" />
                        </div>
                    ))}
                </div>
            );
        }
        if (isError && items.length === 0) {
            return <ErrorState onRetry={() => refetch()} retrying={isFetching} />;
        }
        if (items.length === 0) {
            return (
                <EmptyState
                    icon={<Book2 size={26} weight="BoldDuotone" />}
                    title={t("bots.detail.knowledge.noItems", {
                        category: t(`bots.detail.knowledge.categories.${selectedCat}`).toLowerCase(),
                    })}
                    description={t("knowledgeSources.emptyHint")}
                    action={{ label: t("bots.detail.knowledge.addItem"), onClick: openAdd }}
                />
            );
        }
        return (
            <div ref={scrollRef} className="overflow-y-auto scrollbar-none max-h-[calc(100dvh-300px)] lg:max-h-[calc(100dvh-260px)]">
                {items.map(renderItem)}
                {isFetchingNextPage && (
                    <div className="divide-y divide-zk-border">
                        {[0, 1].map((i) => (
                            <div key={i} className="flex items-center gap-3 px-4 py-3 min-h-[64px]">
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-2/5" />
                                    <Skeleton className="h-3 w-4/5" />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-4 animate-in">
            {/* Category filter — horizontal scroll chip row with edge-fade peek (§10.3) */}
            <div className="relative -mx-4 lg:mx-0">
                <div className="flex gap-2 overflow-x-auto scrollbar-none px-4 lg:px-0 py-1 lg:flex-wrap">
                    {CATEGORY_ORDER.map((cat) => (
                        <FilterChip
                            key={cat}
                            selected={selectedCat === cat}
                            count={countMap[cat] ?? 0}
                            countLoading={summaryLoading}
                            onClick={() => handleCatChange(cat)}
                        >
                            {t(`bots.detail.knowledge.categories.${cat}`)}
                        </FilterChip>
                    ))}
                </div>
                {/* Edge fades signal more chips to scroll (mobile only) */}
                <div className="lg:hidden pointer-events-none absolute inset-y-0 left-0 w-4 bg-gradient-to-r from-[var(--color-surface)] to-transparent" />
                <div className="lg:hidden pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[var(--color-surface)] to-transparent" />
            </div>

            {/* Live count for the active filter + primary "Qo'shish" action (§10.2) */}
            <div className="flex items-center justify-between gap-3">
                {summaryLoading
                    ? <Skeleton className="h-4 w-24" />
                    : <p className="text-zk-caption text-zk-secondary">
                        {t("bots.detail.knowledge.totalItems", { count: catCount })}
                      </p>
                }
                <Button size="sm" onClick={openAdd} className="shrink-0">
                    <AddCircle size={16} weight="BoldDuotone" />
                    {t("bots.detail.knowledge.addItem")}
                </Button>
            </div>

            {/* List */}
            <div className="rounded-zk-lg border border-zk-border bg-zk-surface overflow-hidden">
                {renderList()}
            </div>

            <KnowledgeFormDialog
                botId={botId}
                open={dialogOpen}
                onClose={closeDialog}
                initial={editingItem ?? undefined}
                defaultCategory={selectedCat}
            />

            {/* Delete confirmation sheet (§10.3, §10.10) — never destructive on first tap */}
            <Dialog open={!!deletingItem} onClose={() => setDeletingItem(null)} panelClassName="animate-pop">
                <DialogHeader onClose={() => setDeletingItem(null)}>
                    <DialogTitle>{t("bots.detail.knowledge.deleteConfirmTitle")}</DialogTitle>
                </DialogHeader>
                <DialogBody>
                    <p className="text-sm text-zk-secondary">
                        {t("bots.detail.knowledge.deleteConfirmDesc", { key: deletingItem?.itemKey ?? "" })}
                    </p>
                </DialogBody>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setDeletingItem(null)}>{t("common.cancel")}</Button>
                    <Button variant="danger" loading={deleteItem.isPending} onClick={confirmDelete}>
                        {t("common.delete")}
                    </Button>
                </DialogFooter>
            </Dialog>
        </div>
    );
}

/* ───────────────────────────── Data sources (Manbalar) ──────────────────────── */
function DataSourcesSection({ botId }: { botId: number }) {
    const { t } = useTranslation();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [jobId, setJobId] = useState<string | null>(null);
    const [defaultCategory, setDefaultCategory] = useState<string>("PRODUCT");
    const [dragOver, setDragOver] = useState(false);

    const startImport = useStartImport(botId);
    const jobQuery = useImportJobStatus(botId, jobId);
    const job = jobQuery.data;

    const handleFile = (file: File) => {
        if (!file) return;
        const allowed = ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "text/csv", "application/json", "text/plain"];
        if (!allowed.includes(file.type) && !file.name.match(/\.(xlsx|csv|json)$/i)) return;
        if (file.size > 5 * 1024 * 1024) return;
        startImport.mutate({ file, defaultCategory }, {
            onSuccess: (data) => setJobId(data.jobId),
        });
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    };

    const resetJob = () => { setJobId(null); };
    const isRunning = job && (job.status === "QUEUED" || job.status === "PROCESSING");

    return (
        <div className="space-y-4 animate-in">
            {/* File import */}
            <Card padding="none" className="overflow-hidden">
                <div className="flex items-center gap-3 px-4 py-4 border-b border-zk-border">
                    <div className="w-9 h-9 rounded-zk-sm bg-zk-accent-tint text-zk-accent flex items-center justify-center shrink-0">
                        <Bolt size={18} weight="BoldDuotone" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-zk-body-md text-zk">{t("knowledgeSources.importTitle")}</span>
                            <Badge variant="primary">{t("knowledgeSources.newBadge")}</Badge>
                        </div>
                        <p className="text-zk-caption text-zk-tertiary mt-0.5">{t("knowledgeSources.importDesc")}</p>
                    </div>
                </div>

                <div className="px-4 py-4 space-y-3">
                    {/* Job result */}
                    {job && !isRunning && (
                        <div className={cn(
                            "flex items-start gap-3 p-3.5 rounded-zk-md border",
                            job.status === "COMPLETED"
                                ? "bg-zk-success-tint border-zk-success/25"
                                : "bg-zk-danger-tint border-zk-danger/25",
                        )}>
                            {job.status === "COMPLETED"
                                ? <CheckCircle size={18} weight="BoldDuotone" className="text-zk-success shrink-0" />
                                : <DangerCircle size={18} weight="BoldDuotone" className="text-zk-danger shrink-0" />
                            }
                            <div className="flex-1 min-w-0">
                                <p className="text-zk-body-md text-zk">
                                    {job.status === "COMPLETED"
                                        ? t("knowledgeSources.importDone", { count: job.imported ?? 0 })
                                        : t("knowledgeSources.importFailed")}
                                </p>
                                {job.status === "COMPLETED" && (
                                    <p className="text-zk-caption text-zk-secondary mt-0.5">
                                        {t("knowledgeSources.importStats", {
                                            imported: job.imported ?? 0,
                                            skipped: job.skipped ?? 0,
                                            failed: job.failed ?? 0,
                                        })}
                                    </p>
                                )}
                                {job.errorMessage && (
                                    <p className="text-zk-caption text-zk-danger mt-0.5">{job.errorMessage}</p>
                                )}
                                {job.errors && job.errors.length > 0 && (
                                    <div className="mt-2 space-y-1">
                                        {job.errors.slice(0, 5).map((e, i) => (
                                            <p key={i} className="text-[11px] text-zk-danger font-mono">
                                                {t("knowledgeSources.importRow")} {e.row}{e.key ? ` (${e.key})` : ""}: {e.reason}
                                            </p>
                                        ))}
                                        {job.errors.length > 5 && (
                                            <p className="text-[11px] text-zk-tertiary">+{job.errors.length - 5}</p>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button onClick={resetJob} className="shrink-0 p-1 text-zk-tertiary hover:text-zk-secondary">
                                <CloseCircle size={16} />
                            </button>
                        </div>
                    )}

                    {/* Drop zone */}
                    {!job && (
                        <>
                            <div
                                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                onDragLeave={() => setDragOver(false)}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={cn(
                                    "flex flex-col items-center justify-center gap-2 px-6 py-8 rounded-zk-md border-2 border-dashed cursor-pointer transition-all text-center",
                                    dragOver
                                        ? "border-zk-accent bg-zk-accent-tint"
                                        : "border-zk-border-strong bg-zk-elevated hover:border-zk-accent/50",
                                    startImport.isPending && "pointer-events-none opacity-60",
                                )}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".xlsx,.csv,.json"
                                    className="sr-only"
                                    onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
                                />
                                {startImport.isPending
                                    ? <Restart size={18} className="text-zk-accent animate-spin" />
                                    : <UploadMinimalistic size={18} className="text-zk-tertiary" />
                                }
                                <div>
                                    <p className="text-zk-body-md text-zk">{t("knowledgeSources.importDropTitle")}</p>
                                    <p className="text-zk-caption text-zk-tertiary mt-0.5">{t("knowledgeSources.importDropHint")}</p>
                                </div>
                            </div>

                            {/* Default category */}
                            <div className="flex items-center gap-2">
                                <span className="text-zk-caption text-zk-secondary shrink-0">{t("knowledgeSources.importDefaultCat")}</span>
                                <div className="relative">
                                    <select
                                        value={defaultCategory}
                                        onChange={(e) => setDefaultCategory(e.target.value)}
                                        className="appearance-none rounded-zk-sm border border-zk-border bg-zk-elevated text-zk pl-3 pr-8 py-1.5 text-zk-caption"
                                    >
                                        {CATEGORY_ORDER.map((c) => (
                                            <option key={c} value={c}>{t(`bots.detail.knowledge.categories.${c}`)}</option>
                                        ))}
                                    </select>
                                    <AltArrowDown size={12} className="text-zk-tertiary absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Progress */}
                    {isRunning && (
                        <div className="flex items-center gap-3 p-3.5 rounded-zk-md bg-zk-elevated border border-zk-border">
                            <Restart size={18} className="text-zk-accent animate-spin" />
                            <div>
                                <p className="text-zk-body-md text-zk">{t("knowledgeSources.importProcessing")}</p>
                                <p className="text-zk-caption text-zk-tertiary">{job.status}</p>
                            </div>
                        </div>
                    )}

                    <p className="text-[11px] text-zk-tertiary text-center">{t("knowledgeSources.importPlanNote")}</p>
                </div>

                <FormatReference />
            </Card>

            {/* Business API — roadmap */}
            <BusinessApiCard />
        </div>
    );
}

function FormatReference() {
    const { t } = useTranslation();
    const [fmt, setFmt] = useState<"xlsx" | "csv" | "json">("xlsx");
    return (
        <div className="border-t border-zk-border">
            <div className="px-4 pt-3 pb-2 flex items-center justify-between">
                <p className="zk-overline text-zk-tertiary">{t("knowledgeSources.importFormatsTitle")}</p>
                <div className="flex gap-1">
                    {(["xlsx", "csv", "json"] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFmt(f)}
                            className={cn(
                                "px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-all zk-focus-ring",
                                fmt === f
                                    ? "bg-zk-accent-tint text-zk-accent"
                                    : "text-zk-tertiary hover:bg-black/[0.05] dark:hover:bg-white/[0.06]",
                            )}
                        >.{f}</button>
                    ))}
                </div>
            </div>

            <div className="px-4 pb-3">
                {fmt === "xlsx" && (
                    <div className="overflow-x-auto rounded-zk-sm border border-zk-border">
                        <table className="w-full text-[11px]">
                            <thead>
                            <tr className="bg-zk-elevated">
                                {["key *", "value *", "category", "expires_at"].map((h) => (
                                    <th key={h} className="text-left px-2.5 py-1.5 font-semibold text-zk-secondary border-b border-zk-border whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            <tr className="border-b border-zk-border">
                                <td className="px-2.5 py-1.5 font-mono text-zk">wifi_password</td>
                                <td className="px-2.5 py-1.5 text-zk-secondary">guest123</td>
                                <td className="px-2.5 py-1.5 text-zk-tertiary">PRODUCT</td>
                                <td className="px-2.5 py-1.5 text-zk-tertiary">2025-06-30</td>
                            </tr>
                            <tr>
                                <td className="px-2.5 py-1.5 font-mono text-zk">opening_hours</td>
                                <td className="px-2.5 py-1.5 text-zk-secondary">Mon–Sat 9–21</td>
                                <td className="px-2.5 py-1.5 text-zk-tertiary">HOURS</td>
                                <td className="px-2.5 py-1.5 text-zk-tertiary/60 italic">—</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                )}
                {fmt === "csv" && (
                    <pre className="text-[11px] font-mono text-zk-secondary bg-zk-elevated rounded-zk-sm px-3 py-2.5 overflow-x-auto border border-zk-border leading-relaxed">{`key,value,category,expires_at
wifi_password,guest123,PRODUCT,2025-06-30
opening_hours,"Mon-Sat 9-21",HOURS,`}</pre>
                )}
                {fmt === "json" && (
                    <pre className="text-[11px] font-mono text-zk-secondary bg-zk-elevated rounded-zk-sm px-3 py-2.5 overflow-x-auto border border-zk-border leading-relaxed">{`[{"key":"wifi_password","value":"guest123",
  "category":"PRODUCT","expires_at":"2025-06-30"},
 {"key":"opening_hours","value":"Mon-Sat 9-21",
  "category":"HOURS","expires_at":null}]`}</pre>
                )}
                <div className="flex flex-wrap gap-1 mt-2">
                    {CATEGORY_ORDER.map((c) => (
                        <span key={c} className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06] text-zk-tertiary">{c}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

function BusinessApiCard() {
    const { t } = useTranslation();
    const features = [
        { icon: Global, text: t("knowledgeSources.apiFeature1") },
        { icon: Code, text: t("knowledgeSources.apiFeature2") },
        { icon: Bolt, text: t("knowledgeSources.apiFeature3") },
    ];
    return (
        <Card padding="none" className="overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-4 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-zk-sm bg-zk-accent-tint text-zk-accent flex items-center justify-center shrink-0">
                        <ServerMinimalistic size={18} weight="BoldDuotone" />
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <span className="text-zk-body-md text-zk">{t("knowledgeSources.businessApiName")}</span>
                            <Badge variant="default">{t("knowledgeSources.comingSoon")}</Badge>
                        </div>
                        <p className="text-zk-caption text-zk-tertiary mt-0.5">{t("knowledgeSources.businessApiDesc")}</p>
                    </div>
                </div>
            </div>
            <div className="px-4 pb-3 space-y-1.5">
                {features.map(({ icon: Icon, text }, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-zk-accent shrink-0" />
                        <span className="text-zk-caption text-zk-secondary">{text}</span>
                    </div>
                ))}
            </div>
            <div className="px-4 py-3 border-t border-zk-border flex items-center justify-between gap-3">
                <Button variant="secondary" size="sm" disabled>
                    {t("knowledgeSources.connectBtn")}
                </Button>
                <span className="text-[11px] text-zk-tertiary">{t("knowledgeSources.apiPlanNote")}</span>
            </div>
        </Card>
    );
}

/* ───────────────────────────── Page ─────────────────────────────────────────── */
function KnowledgePage() {
    const { t } = useTranslation();
    const { selection } = useHaptics();
    const { botId: botIdStr } = Route.useParams();
    const botId = Number(botIdStr);
    const queryClient = useQueryClient();
    const handleRefresh = () => queryClient.invalidateQueries();
    const [subNav, setSubNav] = useState<KnowledgeSubNav>("entries");

    const { data: bot, isLoading } = useBotDetail(botId);
    const { data: summary } = useBotKnowledgeSummary(botId);

    if (isLoading) return (
        <div className="space-y-4 animate-in">
            <Skeleton className="h-7 w-44" />
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-10 w-48 rounded-full" />
            <Skeleton className="h-64 w-full rounded-zk-lg" />
        </div>
    );

    if (!bot) return null;

    const SUBNAVS: { id: KnowledgeSubNav; label: string; icon: typeof Notes; isNew?: boolean }[] = [
        { id: "entries", label: t("knowledgeSources.subNavEntries"), icon: Notes },
        { id: "sources", label: t("knowledgeSources.subNavSources"), icon: ThreeSquares, isNew: true },
    ];

    return (
        <PullToRefresh onRefresh={handleRefresh}>
        <div className="animate-slide-in-right pb-24 lg:pb-6">
            {/* Mobile header — back is Telegram's native BackButton (§10.3), no custom chevron */}
            <div className="lg:hidden mb-4">
                <h1 className="text-zk-title text-zk font-display truncate leading-tight">
                    {t("knowledgeSources.pageTitle")}
                </h1>
                <p className="text-zk-caption text-zk-tertiary mt-0.5 truncate">@{bot.botUsername}</p>
            </div>

            {/* Desktop header — keeps a back link (no Telegram BackButton on web) */}
            <div className="hidden lg:block mb-6">
                <Link to="/bots/$botId" params={{ botId: botIdStr }} from="/bots/$botId/knowledge"
                      onClick={() => sessionStorage.setItem("nav_dir", "back")}>
                    <Button variant="ghost" size="sm">
                        <AltArrowLeft size={16} />
                        @{bot.botUsername}
                    </Button>
                </Link>
                <div className="mt-3">
                    <h1 className="text-zk-title text-zk font-display">{t("knowledgeSources.pageTitle")}</h1>
                    <p className="text-zk-caption text-zk-secondary mt-1">
                        {summary
                            ? t("bots.detail.knowledge.totalItems", { count: summary.totalItems })
                            : t("bots.detail.knowledge.loading")}
                        <span className="mx-2 text-zk-tertiary">·</span>
                        @{bot.botUsername}
                    </p>
                </div>
            </div>

            {/* Top tabs — unified segmented control (§5), same as bot/group detail */}
            <div className="flex gap-1 p-1 rounded-zk-xl bg-black/[0.04] dark:bg-white/[0.06] w-full sm:w-fit mb-5">
                {SUBNAVS.map((s) => {
                    const active = subNav === s.id;
                    return (
                        <button
                            key={s.id}
                            onClick={() => { selection(); setSubNav(s.id); }}
                            className={cn(
                                "flex flex-1 sm:flex-none items-center justify-center gap-1.5 py-2 px-4 rounded-full text-zk-caption font-semibold transition-all duration-200 zk-focus-ring",
                                active ? "bg-zk-elevated text-zk-accent shadow-[var(--elevation-sm)]" : "text-zk-tertiary",
                            )}
                        >
                            <s.icon size={18} weight={active ? "BoldDuotone" : "LineDuotone"} className="shrink-0" />
                            {s.label}
                            {s.isNew && (
                                <Badge variant="primary">
                                    {t("knowledgeSources.newBadge")}
                                </Badge>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Content */}
            {subNav === "entries"
                ? <ManualEntriesSection botId={botId} />
                : <DataSourcesSection botId={botId} />
            }
        </div>
        </PullToRefresh>
    );
}
