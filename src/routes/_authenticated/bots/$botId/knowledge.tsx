import { useState, useRef, useCallback, useEffect } from "react";
import { AddCircle, AltArrowDown, AltArrowLeft, Bolt, Book2, CheckCircle, ClockCircle, CloseCircle, Code, DangerCircle, Diskette, Global, Notes, PenNewSquare, Restart, ServerMinimalistic, ThreeSquares, UploadMinimalistic } from "@solar-icons/react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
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
import { addDays, addMonths, formatDistanceToNow } from "date-fns";
import { ru } from "date-fns/locale";
import type { UpsertKnowledge, KnowledgeItem, KnowledgeCategory } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/bots/$botId/knowledge")({
    component: KnowledgePage,
});

type KnowledgeSubNav = "entries" | "sources";

const CATEGORY_COLORS: Record<KnowledgeCategory, string> = {
    PRODUCT: "bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-400",
    FAQ:     "bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400",
    POLICY:  "bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-400",
    HOURS:   "bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-400",
    CONTACT: "bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-400",
};

const CATEGORY_BG: Record<KnowledgeCategory, string> = {
    PRODUCT: "bg-blue-500",
    FAQ:     "bg-violet-500",
    POLICY:  "bg-amber-500",
    HOURS:   "bg-emerald-500",
    CONTACT: "bg-rose-500",
};

const CATEGORY_ORDER: KnowledgeCategory[] = ["PRODUCT", "FAQ", "POLICY", "HOURS", "CONTACT"];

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

    const EXPIRY_OPTIONS = [
        { label: t("bots.detail.knowledge.expiry.never"), value: null },
        { label: "7 " + t("bots.detail.knowledge.expiry.days"), value: () => addDays(new Date(), 7).toISOString() },
        { label: "30 " + t("bots.detail.knowledge.expiry.days"), value: () => addDays(new Date(), 30).toISOString() },
        { label: "6 " + t("bots.detail.knowledge.expiry.months"), value: () => addMonths(new Date(), 6).toISOString() },
        { label: "12 " + t("bots.detail.knowledge.expiry.months"), value: () => addMonths(new Date(), 12).toISOString() },
    ];

    const [expiryIdx, setExpiryIdx] = useState(0);

    const { register, handleSubmit, reset, formState: { errors } } = useForm<UpsertKnowledge>({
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
            setExpiryIdx(0);
        }
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    const onSubmit = (data: UpsertKnowledge) => {
        const opt = EXPIRY_OPTIONS[expiryIdx];
        const expiresAt = !opt || opt.value === null ? null : typeof opt.value === "function" ? opt.value() : null;
        upsert.mutate({ ...data, expiresAt }, { onSuccess: onClose });
    };

    return (
        <Dialog open={open} onClose={onClose} panelClassName="animate-pop">
            <DialogHeader onClose={onClose}>
                <DialogTitle>
                    {initial?.id ? t("bots.detail.knowledge.editItem") : t("bots.detail.knowledge.addKnowledge")}
                </DialogTitle>
            </DialogHeader>
            <DialogBody className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                        <label className="block text-sm font-medium text-text-primary">
                            {t("bots.detail.knowledge.category")}
                        </label>
                        <div className="relative">
                            <select
                                className="w-full appearance-none rounded-xl border border-border-subtle bg-white/50 dark:bg-white/[0.06] px-4 pr-10 py-2.5 text-sm text-text-primary focus-ring focus:border-primary-300"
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
                {/* Expiry picker */}
                <div className="space-y-1.5">
                    <label className="flex items-center gap-1 text-xs font-medium text-text-secondary">
                        <ClockCircle size={14} />
                        {t("bots.detail.knowledge.expiry.label")}
                    </label>
                    <div className="flex gap-1.5 flex-wrap">
                        {EXPIRY_OPTIONS.map((opt, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => setExpiryIdx(i)}
                                className={cn(
                                    "px-3 py-1 rounded-full text-xs font-semibold transition-all",
                                    i === expiryIdx
                                        ? "bg-primary-500 text-white"
                                        : "bg-black/[0.05] dark:bg-white/[0.07] text-text-secondary hover:bg-black/[0.08] dark:hover:bg-white/[0.10]",
                                )}
                            >
                                {opt.label}
                            </button>
                        ))}
                    </div>
                </div>
            </DialogBody>
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={onClose} className="whitespace-nowrap">
                    {t("common.cancel")}
                </Button>
                <Button type="button" loading={upsert.isPending} onClick={handleSubmit(onSubmit)} className="flex-1 whitespace-nowrap">
                    <Diskette size={14} />
                    {initial?.id ? t("bots.detail.knowledge.saveChanges") : t("bots.detail.knowledge.addItem")}
                </Button>
            </DialogFooter>
        </Dialog>
    );
}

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
        <div className="space-y-5 animate-in">

            {/* File Import card */}
            <div className="rounded-2xl border border-black/[0.08] dark:border-white/[0.10] overflow-hidden">
                <div className="flex items-center gap-3 px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
                    <div className="w-9 h-9 rounded-xl bg-primary-100 dark:bg-primary-500/20 flex items-center justify-center shrink-0">
                        <Bolt size={16} className="text-primary-600" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-text-primary">{t("knowledgeSources.importTitle")}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-100 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400 uppercase tracking-wide whitespace-nowrap">
                                {t("knowledgeSources.newBadge")}
                            </span>
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5">{t("knowledgeSources.importDesc")}</p>
                    </div>
                </div>

                {/* Upload zone */}
                <div className="px-5 py-5 space-y-3">
                    {/* Job result */}
                    {job && !isRunning && (
                        <div className={cn(
                            "flex items-start gap-3 p-4 rounded-xl border",
                            job.status === "COMPLETED"
                                ? "bg-emerald-50 dark:bg-emerald-500/10 border-emerald-100 dark:border-emerald-500/20"
                                : "bg-red-50 dark:bg-red-500/10 border-red-100 dark:border-red-500/20",
                        )}>
                            {job.status === "COMPLETED"
                                ? <CheckCircle size={16} className="text-emerald-600" />
                                : <DangerCircle size={16} className="text-red-500" />
                            }
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-text-primary">
                                    {job.status === "COMPLETED"
                                        ? t("knowledgeSources.importDone", { count: job.imported ?? 0 })
                                        : t("knowledgeSources.importFailed")}
                                </p>
                                {job.status === "COMPLETED" && (
                                    <p className="text-xs text-text-secondary mt-0.5">
                                        {t("knowledgeSources.importStats", {
                                            imported: job.imported ?? 0,
                                            skipped: job.skipped ?? 0,
                                            failed: job.failed ?? 0,
                                        })}
                                    </p>
                                )}
                                {job.errorMessage && (
                                    <p className="text-xs text-red-600 mt-0.5">{job.errorMessage}</p>
                                )}
                                {job.errors && job.errors.length > 0 && (
                                    <div className="mt-2 space-y-1">
                                        {job.errors.slice(0, 5).map((e, i) => (
                                            <p key={i} className="text-[11px] text-red-600 font-mono">
                                                Row {e.row}{e.key ? ` (${e.key})` : ""}: {e.reason}
                                            </p>
                                        ))}
                                        {job.errors.length > 5 && (
                                            <p className="text-[11px] text-text-tertiary">+{job.errors.length - 5} more</p>
                                        )}
                                    </div>
                                )}
                            </div>
                            <button onClick={resetJob} className="shrink-0 p-1 text-text-tertiary hover:text-text-secondary">
                                <CloseCircle size={14} />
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
                                    "flex flex-col items-center justify-center gap-2 px-6 py-8 rounded-xl border-2 border-dashed cursor-pointer transition-all text-center",
                                    dragOver
                                        ? "border-primary-400 bg-primary-50 dark:bg-primary-500/10"
                                        : "border-black/[0.10] dark:border-white/[0.12] bg-black/[0.02] dark:bg-white/[0.02] hover:border-primary-300 hover:bg-primary-50/50 dark:hover:bg-primary-500/5",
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
                                    ? <Restart size={16} className="text-primary-400" />
                                    : <UploadMinimalistic size={16} className="text-text-tertiary" />
                                }
                                <div>
                                    <p className="text-sm font-semibold text-text-primary">{t("knowledgeSources.importDropTitle")}</p>
                                    <p className="text-xs text-text-tertiary mt-0.5">{t("knowledgeSources.importDropHint")}</p>
                                </div>
                            </div>

                            {/* Default category */}
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-text-secondary shrink-0">{t("knowledgeSources.importDefaultCat")}</span>
                                <div className="relative">
                                    <select
                                        value={defaultCategory}
                                        onChange={(e) => setDefaultCategory(e.target.value)}
                                        className="appearance-none rounded-lg border border-border-subtle bg-white/50 dark:bg-white/[0.06] pl-3 pr-8 py-1.5 text-xs text-text-primary"
                                    >
                                        {["PRODUCT","FAQ","POLICY","CONTACT","HOURS"].map((c) => (
                                            <option key={c} value={c}>{c}</option>
                                        ))}
                                    </select>
                                    <AltArrowDown size={12} className="text-text-tertiary absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                </div>
                            </div>
                        </>
                    )}

                    {/* Progress */}
                    {isRunning && (
                        <div className="flex items-center gap-3 p-4 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/[0.05] dark:border-white/[0.06]">
                            <Restart size={16} className="text-primary-400" />
                            <div>
                                <p className="text-sm font-medium text-text-primary">{t("knowledgeSources.importProcessing")}</p>
                                <p className="text-xs text-text-tertiary">{job.status}</p>
                            </div>
                        </div>
                    )}

                    <p className="text-[11px] text-text-tertiary text-center">{t("knowledgeSources.importPlanNote")}</p>
                </div>

                {/* File format reference — compact tabbed */}
                <FormatReference t={t} />
            </div>

            {/* Business API card */}
            <BusinessApiCard t={t} />
        </div>
    );
}

function FormatReference({ t }: { t: (k: string) => string }) {
    const [fmt, setFmt] = useState<"xlsx" | "csv" | "json">("xlsx");
    return (
        <div className="border-t border-black/[0.06] dark:border-white/[0.08]">
            <div className="px-4 pt-3 pb-2 flex items-center justify-between">
                <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">{t("knowledgeSources.importFormatsTitle")}</p>
                <div className="flex gap-1">
                    {(["xlsx", "csv", "json"] as const).map((f) => (
                        <button
                            key={f}
                            onClick={() => setFmt(f)}
                            className={cn(
                                "px-2.5 py-0.5 rounded-md text-[11px] font-bold transition-all",
                                fmt === f
                                    ? f === "xlsx" ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400"
                                        : f === "csv" ? "bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400"
                                            : "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-400"
                                    : "text-text-tertiary hover:bg-black/[0.05] dark:hover:bg-white/[0.06]",
                            )}
                        >.{f}</button>
                    ))}
                </div>
            </div>

            <div className="px-4 pb-3">
                {fmt === "xlsx" && (
                    <div className="overflow-x-auto rounded-lg border border-black/[0.06] dark:border-white/[0.08]">
                        <table className="w-full text-[11px]">
                            <thead>
                            <tr className="bg-black/[0.03] dark:bg-white/[0.04]">
                                {["key *", "value *", "category", "expires_at"].map((h) => (
                                    <th key={h} className="text-left px-2.5 py-1.5 font-semibold text-text-secondary border-b border-black/[0.05] dark:border-white/[0.06] whitespace-nowrap">{h}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            <tr className="border-b border-black/[0.03] dark:border-white/[0.04]">
                                <td className="px-2.5 py-1.5 font-mono text-text-primary">wifi_password</td>
                                <td className="px-2.5 py-1.5 text-text-secondary">guest123</td>
                                <td className="px-2.5 py-1.5 text-text-tertiary">PRODUCT</td>
                                <td className="px-2.5 py-1.5 text-text-tertiary">2025-06-30</td>
                            </tr>
                            <tr>
                                <td className="px-2.5 py-1.5 font-mono text-text-primary">opening_hours</td>
                                <td className="px-2.5 py-1.5 text-text-secondary">Mon–Sat 9–21</td>
                                <td className="px-2.5 py-1.5 text-text-tertiary">HOURS</td>
                                <td className="px-2.5 py-1.5 text-text-tertiary/50 italic">—</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                )}
                {fmt === "csv" && (
                    <pre className="text-[11px] font-mono text-text-secondary bg-black/[0.03] dark:bg-white/[0.04] rounded-lg px-3 py-2.5 overflow-x-auto border border-black/[0.05] dark:border-white/[0.06] leading-relaxed">{`key,value,category,expires_at
wifi_password,guest123,PRODUCT,2025-06-30
opening_hours,"Mon-Sat 9-21",HOURS,`}</pre>
                )}
                {fmt === "json" && (
                    <pre className="text-[11px] font-mono text-text-secondary bg-black/[0.03] dark:bg-white/[0.04] rounded-lg px-3 py-2.5 overflow-x-auto border border-black/[0.05] dark:border-white/[0.06] leading-relaxed">{`[{"key":"wifi_password","value":"guest123",
  "category":"PRODUCT","expires_at":"2025-06-30"},
 {"key":"opening_hours","value":"Mon-Sat 9-21",
  "category":"HOURS","expires_at":null}]`}</pre>
                )}
                <div className="flex flex-wrap gap-1 mt-2">
                    {["PRODUCT","FAQ","POLICY","CONTACT","HOURS"].map((c) => (
                        <span key={c} className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-black/[0.04] dark:bg-white/[0.06] text-text-tertiary">{c}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}

function BusinessApiCard({ t }: { t: (k: string) => string }) {
    const features = [
        { icon: Global, text: t("knowledgeSources.apiFeature1") },
        { icon: Code, text: t("knowledgeSources.apiFeature2") },
        { icon: Bolt, text: t("knowledgeSources.apiFeature3") },
    ];
    return (
        <div className="rounded-2xl overflow-hidden border border-violet-200 dark:border-violet-500/20 bg-gradient-to-br from-violet-50 via-white to-indigo-50 dark:from-violet-950/30 dark:via-[#111] dark:to-indigo-950/20">
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-violet-500 flex items-center justify-center shrink-0 shadow-md shadow-violet-500/30">
                        <ServerMinimalistic size={20} className="text-white" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-text-primary">{t("knowledgeSources.businessApiName")}</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-100 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 uppercase tracking-wide whitespace-nowrap">
                                {t("knowledgeSources.comingSoon")}
                            </span>
                        </div>
                        <p className="text-xs text-text-secondary mt-0.5">{t("knowledgeSources.businessApiDesc")}</p>
                    </div>
                </div>
            </div>
            <div className="px-5 pb-3 space-y-1.5">
                {features.map(({ icon: Icon, text }, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-violet-400 shrink-0" />
                        <span className="text-xs text-text-secondary">{text}</span>
                    </div>
                ))}
            </div>
            <div className="px-5 py-3 border-t border-violet-100 dark:border-violet-500/10 flex items-center justify-between">
                <button disabled className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold bg-violet-100 dark:bg-violet-500/20 text-violet-400 cursor-not-allowed opacity-60">
                    {t("knowledgeSources.connectBtn")}
                </button>
                <span className="text-[11px] text-text-tertiary">{t("knowledgeSources.apiPlanNote")}</span>
            </div>
        </div>
    );
}

function ManualEntriesSection({ botId }: { botId: number }) {
    const { t } = useTranslation();
    const { impact } = useHaptics();
    const [selectedCat, setSelectedCat] = useState<KnowledgeCategory>("PRODUCT");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<KnowledgeItem | null>(null);
    const scrollRef = useRef<HTMLDivElement>(null);

    const { data: summary, isLoading: summaryLoading } = useBotKnowledgeSummary(botId);
    const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
        useInfiniteKnowledge(botId, selectedCat);
    const deleteItem = useDeleteKnowledge(botId);

    const items = data?.pages.flatMap((p) => p.content) ?? [];
    const totalElements = data?.pages[0]?.totalElements ?? 0;
    const countMap = (summary?.categories ?? []).reduce<Record<string, number>>(
        (acc, c) => { acc[c.category] = c.count; return acc; }, {},
    );
    const totalItems = summary?.totalItems ?? 0;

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
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
    };

    const openAdd  = () => { setEditingItem(null); setDialogOpen(true); };
    const openEdit = (item: KnowledgeItem) => { setEditingItem(item); setDialogOpen(true); };
    const closeDialog = () => { setDialogOpen(false); setEditingItem(null); };

    // Compact item row — used in both mobile and desktop
    const renderItem = (item: KnowledgeItem, idx: number, total: number) => {
        const hasExpiry = !!item.expiresAt;
        const isExpired = hasExpiry && new Date(item.expiresAt!) < new Date();
        const expiryLabel = hasExpiry
            ? formatDistanceToNow(new Date(item.expiresAt!), { addSuffix: true, locale: ru })
            : null;

        return (
            <div
                key={item.id}
                className={cn(
                    "flex items-center gap-3 px-3 py-2.5 group transition-colors hover:bg-black/[0.03] dark:hover:bg-white/[0.04]",
                    idx === 0 && "rounded-t-xl",
                    idx === total - 1 && "rounded-b-xl",
                )}
            >
                <div className={cn("w-1.5 h-1.5 rounded-full shrink-0", CATEGORY_BG[item.category])} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-baseline gap-2 min-w-0">
                        <span className="text-sm font-semibold text-text-primary truncate">{item.itemKey}</span>
                        <span className="text-xs text-text-tertiary truncate flex-1 hidden sm:block">{item.itemValue}</span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                        <p className="text-xs text-text-tertiary truncate sm:hidden">{item.itemValue}</p>
                        {expiryLabel && (
                            <span className={cn(
                                "text-[10px] font-semibold px-1.5 py-0.5 rounded-md inline-flex items-center gap-0.5",
                                isExpired
                                    ? "bg-red-50 dark:bg-red-500/15 text-red-500"
                                    : "bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400",
                            )}>
                            <ClockCircle size={14} />
                                {expiryLabel}
                        </span>
                        )}
                        {item.source && item.source !== "MANUAL" && (
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400">
                            {item.source}
                        </span>
                        )}
                    </div>
                </div>
                {/* Desktop: hover-reveal */}
                <div className="hidden sm:flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => { impact("light"); openEdit(item); }}
                        className="p-1.5 rounded-lg text-text-tertiary hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-500/15 transition-all active:scale-95"
                        title={t("common.edit")}
                    >
                        <PenNewSquare size={14} />
                    </button>
                    <button
                        onClick={() => { impact("light"); deleteItem.mutate(item.id); }}
                        disabled={deleteItem.isPending}
                        className="p-1.5 rounded-lg text-text-tertiary hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/15 transition-all active:scale-95 disabled:opacity-40"
                        title={t("common.delete")}
                    >
                        {deleteItem.isPending ? <Restart size={14} /> : <CloseCircle size={14} />}
                    </button>
                </div>
                {/* Mobile: always visible */}
                <div className="flex sm:hidden gap-1 shrink-0">
                    <button
                        onClick={() => openEdit(item)}
                        className="p-1.5 rounded-lg text-text-tertiary active:scale-95 transition-all"
                    >
                        <PenNewSquare size={14} />
                    </button>
                    <button
                        onClick={() => deleteItem.mutate(item.id)}
                        disabled={deleteItem.isPending}
                        className="p-1.5 rounded-lg text-text-tertiary hover:text-red-500 active:scale-95 transition-all disabled:opacity-40"
                    >
                        {deleteItem.isPending ? <Restart size={14} /> : <CloseCircle size={14} />}
                    </button>
                </div>
            </div>
        );
    };

    const renderList = () => {
        if (isLoading) return (
            <div className="space-y-px p-1">
                {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-11 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
                ))}
            </div>
        );
        if (items.length === 0) return (
            <div className="py-12 text-center">
                <Book2 size={16} className="text-text-tertiary" />
                <p className="text-sm font-medium text-text-primary mb-1">
                    {t("bots.detail.knowledge.noItems", {
                        category: t(`bots.detail.knowledge.categories.${selectedCat}`).toLowerCase(),
                    })}
                </p>
                <p className="text-xs text-text-tertiary mb-3">{t("knowledgeSources.emptyHint")}</p>
                <Button size="sm" variant="secondary" onClick={openAdd}>
                    <AddCircle size={14} />
                    {t("bots.detail.knowledge.addFirst")}
                </Button>
            </div>
        );
        return (
            <div ref={scrollRef} className="overflow-y-auto scrollbar-none max-h-[calc(100vh-320px)]">
                {items.map((item, idx) => renderItem(item, idx, items.length))}
                {isFetchingNextPage && (
                    <div className="flex justify-center py-3">
                        <Restart size={16} className="text-primary-400" />
                    </div>
                )}
                {!hasNextPage && items.length > 0 && (
                    <p className="text-center text-[11px] text-text-tertiary py-2">
                        {t("bots.detail.knowledge.ofTotal", { shown: items.length, total: totalElements })}
                    </p>
                )}
            </div>
        );
    };

    const renderCategoryChips = () => (
        <div className="flex gap-2 overflow-x-auto scrollbar-none py-1 -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap lg:gap-1.5">
            {CATEGORY_ORDER.map((cat) => {
                const count = countMap[cat] ?? 0;
                const isActive = selectedCat === cat;
                return (
                    <button
                        key={cat}
                        type="button"
                        onClick={() => { impact("light"); handleCatChange(cat); }}
                        className={cn(
                            "flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all duration-200 shrink-0",
                            isActive
                                ? `${CATEGORY_COLORS[cat]} ring-2 ring-current/20 shadow-sm`
                                : "bg-black/[0.04] dark:bg-white/[0.05] text-text-tertiary hover:bg-black/[0.07] dark:hover:bg-white/[0.08]",
                        )}
                    >
                        {t(`bots.detail.knowledge.categories.${cat}`)}
                        <span className={cn(
                            "w-4 h-4 flex items-center justify-center rounded-full text-[10px] font-bold leading-none shrink-0",
                            isActive ? "bg-white/40 dark:bg-black/20" : "bg-black/[0.06] dark:bg-white/[0.08]",
                        )}>
                            {summaryLoading ? "·" : count}
                        </span>
                    </button>
                );
            })}
        </div>
    );

    return (
        <>
            {/* Mobile */}
            <div className="lg:hidden space-y-3 animate-in">
                {renderCategoryChips()}
                <div className="flex items-center justify-between">
                    <p className="text-xs text-text-tertiary">
                        {summaryLoading ? "·" : totalItems} {t("knowledgeSources.totalLabel")}
                    </p>
                    <Button size="sm" variant="secondary" onClick={openAdd}>
                        <AddCircle size={14} />
                        {t("bots.detail.knowledge.addItem")}
                    </Button>
                </div>
                <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] overflow-hidden">
                    {renderList()}
                </div>
            </div>

            {/* Desktop */}
            <div className="hidden lg:grid lg:grid-cols-[220px_1fr] lg:gap-6 animate-in">
                {/* Sidebar */}
                <div className="space-y-1">
                    <div className="flex items-center justify-between mb-3 px-1">
                        <p className="text-[11px] font-semibold text-text-tertiary uppercase tracking-wider">
                            {t("bots.detail.knowledge.category")}
                        </p>
                        <span className="text-[11px] text-text-tertiary">
                            {summaryLoading ? "·" : totalItems} {t("knowledgeSources.totalLabel")}
                        </span>
                    </div>
                    {CATEGORY_ORDER.map((cat) => {
                        const count = countMap[cat] ?? 0;
                        const isActive = selectedCat === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => handleCatChange(cat)}
                                className={cn(
                                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200",
                                    isActive
                                        ? `${CATEGORY_COLORS[cat]} font-semibold`
                                        : "text-text-secondary hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-text-primary",
                                )}
                            >
                                <div className={cn("w-2 h-2 rounded-full shrink-0", isActive ? CATEGORY_BG[cat] : "bg-black/10 dark:bg-white/15")} />
                                <span className="flex-1 text-sm text-left">{t(`bots.detail.knowledge.categories.${cat}`)}</span>
                                <span className={cn(
                                    "text-[11px] font-bold px-1.5 py-0.5 rounded-full min-w-[22px] text-center",
                                    isActive ? "bg-white/40 dark:bg-black/20" : "bg-black/[0.05] dark:bg-white/[0.07] text-text-tertiary",
                                )}>
                                    {summaryLoading ? "·" : count}
                                </span>
                            </button>
                        );
                    })}
                    {/* Distribution bar */}
                    {!summaryLoading && totalItems > 0 && (
                        <div className="px-3 pt-4 space-y-1.5">
                            <div className="h-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] overflow-hidden flex gap-0.5">
                                {CATEGORY_ORDER.map((cat) => {
                                    const count = countMap[cat] ?? 0;
                                    const width = totalItems > 0 ? (count / totalItems) * 100 : 0;
                                    if (width === 0) return null;
                                    return (
                                        <div key={cat} className={cn("h-full rounded-full transition-all duration-500", CATEGORY_BG[cat])} style={{ width: `${width}%` }} />
                                    );
                                })}
                            </div>
                            <p className="text-[10px] text-text-tertiary">{t("knowledgeSources.distributionLabel")}</p>
                        </div>
                    )}
                </div>

                {/* List pane */}
                <div className="space-y-3 min-w-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle>{t(`bots.detail.knowledge.categories.${selectedCat}`)}</CardTitle>
                            <p className="text-xs text-text-tertiary mt-0.5">
                                {summaryLoading ? "·" : countMap[selectedCat] ?? 0} {t("knowledgeSources.itemsLabel")}
                            </p>
                        </div>
                        <Button size="sm" variant="secondary" onClick={openAdd}>
                            <AddCircle size={14} />
                            {t("bots.detail.knowledge.addItem")}
                        </Button>
                    </div>
                    <div className="rounded-2xl border border-black/[0.06] dark:border-white/[0.08] overflow-hidden">
                        {renderList()}
                    </div>
                </div>
            </div>

            <KnowledgeFormDialog
                botId={botId}
                open={dialogOpen}
                onClose={closeDialog}
                initial={editingItem ?? undefined}
                defaultCategory={selectedCat}
            />
        </>
    );
}

function KnowledgePage() {
    const { t } = useTranslation();
    const { selection } = useHaptics();
    const { botId: botIdStr } = Route.useParams();
    const botId = Number(botIdStr);
    const [subNav, setSubNav] = useState<KnowledgeSubNav>("entries");

    const { data: bot, isLoading } = useBotDetail(botId);
    const { data: summary } = useBotKnowledgeSummary(botId);

    if (isLoading) return (
        <div className="space-y-4 animate-in">
            <div className="h-8 w-48 rounded-xl bg-black/[0.05] dark:bg-white/[0.07] animate-pulse" />
            <div className="h-4 w-32 rounded-lg bg-black/[0.04] dark:bg-white/[0.06] animate-pulse" />
            <div className="h-64 w-full rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] animate-pulse" />
        </div>
    );

    if (!bot) return null;

    return (
        <div className="animate-slide-in-right pb-20 lg:pb-6">
            {/* Mobile header */}
            <div className="lg:hidden mb-4">
                <div className="flex items-center gap-2 mb-3">
                    <Link to="/bots/$botId" params={{ botId: botIdStr }} from="/bots/$botId/knowledge"
                          onClick={() => sessionStorage.setItem("nav_dir", "back")}>
                        <button className="p-1.5 -ml-1.5 rounded-xl text-text-tertiary hover:text-text-primary hover:bg-black/5 dark:hover:bg-white/6 transition-colors">
                            <AltArrowLeft size={16} />
                        </button>
                    </Link>
                    <div className="min-w-0 flex-1">
                        <div className="text-base font-bold text-text-primary truncate leading-tight">
                            {t("knowledgeSources.pageTitle")}
                        </div>
                        <div className="text-xs text-text-tertiary">@{bot.botUsername}</div>
                    </div>
                </div>
            </div>

            {/* Desktop header */}
            <div className="hidden lg:block mb-6">
                <Link to="/bots/$botId" params={{ botId: botIdStr }} from="/bots/$botId/knowledge"
                      onClick={() => sessionStorage.setItem("nav_dir", "back")}>
                    <Button variant="ghost" size="sm">
                        <AltArrowLeft size={16} />
                        @{bot.botUsername}
                    </Button>
                </Link>
                <div className="mt-3 flex items-end justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-text-primary font-display">
                            {t("knowledgeSources.pageTitle")}
                        </h1>
                        <p className="text-sm text-text-secondary mt-0.5">
                            {summary
                                ? t("bots.detail.knowledge.totalItems", { count: summary.totalItems })
                                : t("bots.detail.knowledge.loading")}
                            <span className="mx-2 text-text-tertiary">·</span>
                            @{bot.botUsername}
                        </p>
                    </div>
                </div>
            </div>

            {/* Sub-navigation */}
            <div className="flex gap-1 p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.06] w-fit mb-5">
                <button
                    onClick={() => { selection(); setSubNav("entries"); }}
                    className={cn(
                        "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                        subNav === "entries"
                            ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                            : "text-text-tertiary hover:text-text-secondary",
                    )}
                >
                    <Notes size={22} weight={subNav === "entries" ? "BoldDuotone" : "LineDuotone"} />
                    {t("knowledgeSources.subNavEntries")}
                </button>
                <button
                    onClick={() => { selection(); setSubNav("sources"); }}
                    className={cn(
                        "flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200",
                        subNav === "sources"
                            ? "bg-white dark:bg-white/[0.10] shadow-sm text-text-primary"
                            : "text-text-tertiary hover:text-text-secondary",
                    )}
                >
                    <ThreeSquares size={22} weight={subNav === "sources" ? "BoldDuotone" : "LineDuotone"} />
                    {t("knowledgeSources.subNavSources")}
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400">
                        {t("knowledgeSources.newBadge")}
                    </span>
                </button>
            </div>

            {/* Content */}
            {subNav === "entries"
                ? <ManualEntriesSection botId={botId} />
                : <DataSourcesSection botId={botId} />
            }
        </div>
    );
}