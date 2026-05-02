import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { api, handleApiError, normalizePage, PlanLimitError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
    RegisteredBot,
    RegisteredBotDetail,
    RegisterBot,
    UpdateBot,
    SetupInstructions,
    VerifyBotResponse,
    CommunicationStyleOption,
    BotConfig,
    KnowledgeItem,
    KnowledgeSummary,
    UpsertKnowledge,
    ImportJob,
    PageDto,
    InsightsSummary,
    UnansweredMessage,
    TopQuestion,
    HandoffMessage,
    SentimentDay,
    ManagedCreationLinkResponse,
    PendingPollResponse,
} from "@/lib/types";

export interface BotListParams {
    page?: number;
    size?: number;
    includeInactive?: boolean;
}

export function useBots(params: BotListParams = {}) {
    const page = params.page ?? 0;
    const size = params.size ?? 10;
    const includeInactive = params.includeInactive ?? false;

    return useQuery({
        queryKey: queryKeys.bots.list({ page, size, includeInactive }),
        queryFn: async (): Promise<PageDto<RegisteredBot>> => {
            try {
                const searchParams = new URLSearchParams();
                searchParams.set("page", String(page));
                searchParams.set("size", String(size));
                if (includeInactive) searchParams.set("includeInactive", "true");
                const raw = await api
                    .get("admin/bots", { searchParams })
                    .json<unknown>();
                return normalizePage<RegisteredBot>(raw);
            } catch (error) {
                return handleApiError(error);
            }
        },
    });
}

export function useBotDetail(botId: number) {
    return useQuery({
        queryKey: queryKeys.bots.detail(botId),
        queryFn: async (): Promise<RegisteredBotDetail> => {
            try {
                return await api
                    .get(`admin/bots/${botId}`)
                    .json<RegisteredBotDetail>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!botId,
    });
}

export function useRegisterBot() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: RegisterBot) => {
            try {
                return await api
                    .post("admin/bots", { json: data })
                    .json<RegisteredBot>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
            toast.success(i18n.t("toast.botRegistered"));
        },
        onError: (error) => {
            if (!(error instanceof PlanLimitError)) {
                toast.error(i18n.t("toast.error"));
            }
        },
    });
}

export function useUpdateBot(botId: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateBot) => {
            try {
                return await api
                    .put(`admin/bots/${botId}`, { json: data })
                    .json<RegisteredBotDetail>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: (updatedBot) => {
            // Use the fresh response directly — this clears personaIcon/personaColor/chitChatMode
            // when switching away from CUSTOM, as per the Bug 1 fix in api-changes doc
            if (updatedBot) {
                qc.setQueryData(queryKeys.bots.detail(botId), updatedBot);
            }
            qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
            toast.success(i18n.t("toast.botUpdated"));
        },
        onError: (error) => {
            if (!(error instanceof PlanLimitError)) {
                toast.error(i18n.t("toast.error"));
            }
        },
    });
}

export function useDeleteBot() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (botId: number) => {
            try {
                await api.delete(`admin/bots/${botId}`);
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
            toast.success(i18n.t("toast.botDeactivated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useReactivateBot() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (botId: number) => {
            try {
                return await api
                    .post(`admin/bots/${botId}/reactivate`)
                    .json<RegisteredBot>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
            toast.success(i18n.t("toast.botReactivated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function usePermanentDeleteBot() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (botId: number) => {
            try {
                await api.delete(`admin/bots/${botId}/permanent`);
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
            toast.success(i18n.t("toast.botDeleted"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useBotSetupInstructions(botId: number, enabled: boolean) {
    return useQuery({
        queryKey: queryKeys.bots.setupInstructions(botId),
        queryFn: async (): Promise<SetupInstructions> => {
            try {
                return await api
                    .get(`admin/bots/${botId}/setup-instructions`)
                    .json<SetupInstructions>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: enabled && !!botId,
    });
}

export function useVerifyBot(botId: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (): Promise<VerifyBotResponse> => {
            try {
                return await api
                    .post(`admin/bots/${botId}/verify`)
                    .json<VerifyBotResponse>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.detail(botId) });
            qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useBotStyles(personaTemplate: string) {
    return useQuery({
        queryKey: queryKeys.bots.styles(personaTemplate),
        queryFn: async (): Promise<CommunicationStyleOption[]> => {
            try {
                if (personaTemplate === "ZYRAK" || personaTemplate === "CUSTOM") {
                    return [];
                }
                return await api
                    .get("admin/bots/styles", { searchParams: { personaTemplate } })
                    .json<CommunicationStyleOption[]>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!personaTemplate,
    });
}

export function useUpdateBotConfig(botId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data: BotConfig) => {
            try {
                return await api
                    .put(`admin/bots/${botId}/config`, { json: data })
                    .json<RegisteredBotDetail>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.detail(botId) });
            toast.success(i18n.t("toast.configSaved"));
        },
        onError: (error) => {
            if (!(error instanceof PlanLimitError)) {
                toast.error(i18n.t("toast.error"));
            }
        },
    });
}

export function useBotKnowledgeSummary(botId: number) {
    return useQuery({
        queryKey: queryKeys.bots.knowledgeSummary(botId),
        queryFn: async (): Promise<KnowledgeSummary> => {
            try {
                return await api
                    .get(`admin/bots/${botId}/knowledge/summary`)
                    .json<KnowledgeSummary>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!botId,
    });
}

export function useInfiniteKnowledge(botId: number, category: string) {
    return useInfiniteQuery({
        queryKey: queryKeys.bots.knowledgePage(botId, category, 0),
        queryFn: async ({ pageParam = 0 }): Promise<PageDto<KnowledgeItem>> => {
            try {
                const searchParams = new URLSearchParams({
                    category,
                    page: String(pageParam),
                    size: "15",
                });
                const raw = await api
                    .get(`admin/bots/${botId}/knowledge`, { searchParams })
                    .json<unknown>();
                return normalizePage<KnowledgeItem>(raw);
            } catch (error) {
                return handleApiError(error);
            }
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) =>
            lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
        enabled: !!botId && !!category,
    });
}

export function useUpsertKnowledge(botId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data: UpsertKnowledge) => {
            try {
                return await api
                    .put(`admin/bots/${botId}/knowledge`, { json: data })
                    .json<KnowledgeItem>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.knowledge(botId) });
            qc.invalidateQueries({ queryKey: queryKeys.bots.knowledgeSummary(botId) });
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useDeleteKnowledge(botId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (itemId: number) => {
            try {
                await api.delete(`admin/bots/${botId}/knowledge/${itemId}`);
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.knowledge(botId) });
            qc.invalidateQueries({ queryKey: queryKeys.bots.knowledgeSummary(botId) });
        },
        onError: (error) => {
            if (!(error instanceof PlanLimitError)) {
                toast.error(i18n.t("toast.error"));
            }
        },
    });
}

export function useStartImport(botId: number) {
    return useMutation({
        mutationFn: async ({
                               file,
                               defaultCategory,
                           }: {
            file: File;
            defaultCategory?: string;
        }): Promise<{ jobId: string }> => {
            try {
                const form = new FormData();
                form.append("file", file);
                if (defaultCategory) form.append("defaultCategory", defaultCategory);
                return await api
                    .post(`admin/bots/${botId}/knowledge/import`, { body: form })
                    .json<{ jobId: string }>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onError: (error) => {
            if (!(error instanceof PlanLimitError)) {
                toast.error(i18n.t("toast.error"));
            }
        },
    });
}

export function useImportJobStatus(botId: number, jobId: string | null) {
    const qc = useQueryClient();
    return useQuery({
        queryKey: ["importJob", botId, jobId],
        enabled: jobId !== null,
        refetchInterval: (query) => {
            const status = (query.state.data as ImportJob | undefined)?.status;
            if (status === "COMPLETED" || status === "FAILED") return false;
            return 1500;
        },
        queryFn: async (): Promise<ImportJob> => {
            try {
                const data = await api
                    .get(`admin/bots/${botId}/knowledge/import/${jobId}`)
                    .json<ImportJob>();
                if (data.status === "COMPLETED") {
                    qc.invalidateQueries({ queryKey: queryKeys.bots.knowledge(botId) });
                    qc.invalidateQueries({ queryKey: queryKeys.bots.knowledgeSummary(botId) });
                }
                return data;
            } catch (error) {
                return handleApiError(error);
            }
        },
    });
}


export function useInsightsSummary(botId: number, days = 7) {
    return useQuery({
        queryKey: queryKeys.bots.insightsSummary(botId, days),
        queryFn: async (): Promise<InsightsSummary> => {
            try {
                return await api
                    .get(`admin/bots/${botId}/insights/summary`, { searchParams: { days } })
                    .json<InsightsSummary>();
            } catch (error) { return handleApiError(error); }
        },
        enabled: !!botId,
    });
}

export function useInsightsUnanswered(botId: number, days = 7) {
    return useInfiniteQuery({
        queryKey: queryKeys.bots.insightsUnanswered(botId, days),
        queryFn: async ({ pageParam = 0 }): Promise<PageDto<UnansweredMessage>> => {
            try {
                const raw = await api
                    .get(`admin/bots/${botId}/insights/unanswered`, { searchParams: { days, page: pageParam, size: 20 } })
                    .json<unknown>();
                return normalizePage<UnansweredMessage>(raw);
            } catch (error) { return handleApiError(error); }
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) =>
            lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
        enabled: !!botId,
    });
}

export function useInsightsTopQuestions(botId: number, days = 7) {
    return useQuery({
        queryKey: queryKeys.bots.insightsTopQuestions(botId, days),
        queryFn: async (): Promise<TopQuestion[]> => {
            try {
                return await api
                    .get(`admin/bots/${botId}/insights/top-questions`, { searchParams: { days, limit: 10 } })
                    .json<TopQuestion[]>();
            } catch (error) { return handleApiError(error); }
        },
        enabled: !!botId,
    });
}

export function useInsightsHandoff(botId: number, days = 7) {
    return useInfiniteQuery({
        queryKey: queryKeys.bots.insightsHandoff(botId, days),
        queryFn: async ({ pageParam = 0 }): Promise<PageDto<HandoffMessage>> => {
            try {
                const raw = await api
                    .get(`admin/bots/${botId}/insights/handoff`, { searchParams: { days, page: pageParam, size: 20 } })
                    .json<unknown>();
                return normalizePage<HandoffMessage>(raw);
            } catch (error) { return handleApiError(error); }
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) =>
            lastPage.page + 1 < lastPage.totalPages ? lastPage.page + 1 : undefined,
        enabled: !!botId,
    });
}

export function useInsightsSentiment(botId: number, days = 30) {
    return useQuery({
        queryKey: queryKeys.bots.insightsSentiment(botId, days),
        queryFn: async (): Promise<SentimentDay[]> => {
            try {
                return await api
                    .get(`admin/bots/${botId}/insights/sentiment`, { searchParams: { days } })
                    .json<SentimentDay[]>();
            } catch (error) { return handleApiError(error); }
        },
        enabled: !!botId,
    });
}
export function useUpdatePersonaConfig(botId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data: Partial<{ chitChatMode: boolean | null; responseRate: number | null }>): Promise<import("@/lib/types").RegisteredBotDetail> => {
            try {
                return await api.put(`admin/bots/${botId}/persona`, { json: data }).json();
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: (updatedBot) => {
            qc.setQueryData(queryKeys.bots.detail(botId), updatedBot);
            toast.success(i18n.t("toast.saved"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useOptimizePersonaDescription(botId: number) {
    return useMutation({
        mutationFn: async (description: string): Promise<import("@/lib/types").OptimizePersonaDescriptionResponse> => {
            try {
                return await api
                    .post(`admin/bots/${botId}/persona/optimize-description`, { json: { description } })
                    .json();
            } catch (error) { return handleApiError(error); }
        },
    });
}

export function useGeneratePersona(botId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (description: string): Promise<import("@/lib/types").RegisteredBotDetail> => {
            try {
                return await api
                    .post(`admin/bots/${botId}/persona/generate`, { json: { description } })
                    .json();
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: (updatedBot) => {
            qc.setQueryData(queryKeys.bots.detail(botId), updatedBot);
        },
    });
}

export function useGetManagedCreationLink() {
    return useMutation({
        mutationFn: async (): Promise<ManagedCreationLinkResponse> => {
            try {
                return await api.get("admin/bots/managed-creation-link").json<ManagedCreationLinkResponse>();
            } catch (error) {
                return handleApiError(error);
            }
        },
    });
}

export function usePollPendingBot(pendingId: string | null, enabled: boolean) {
    const qc = useQueryClient();
    return useQuery({
        queryKey: ["pendingBot", pendingId],
        enabled: enabled && !!pendingId,
        refetchInterval: (query) => {
            const status = (query.state.data as PendingPollResponse | undefined)?.status;
            if (status === "ready") return false;
            return 2000;
        },
        queryFn: async (): Promise<PendingPollResponse> => {
            try {
                const data = await api.get(`admin/bots/pending/${pendingId}`).json<PendingPollResponse>();
                if (data.status === "ready") {
                    qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
                }
                return data;
            } catch (error) {
                return handleApiError(error);
            }
        },
    });
}

export function useUpdateChitChatMode(botId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (data: { chitChatMode: boolean; responseRate?: number }): Promise<RegisteredBotDetail> => {
            try {
                return await api
                    .put(`admin/bots/${botId}/persona`, { json: data })
                    .json<RegisteredBotDetail>();
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: (updatedBot) => {
            if (updatedBot) qc.setQueryData(queryKeys.bots.detail(botId), updatedBot);
            toast.success(i18n.t("toast.configSaved"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}