import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
    PageDto,
    InsightsSummary,
    UnansweredMessage,
    TopQuestion,
    HandoffMessage,
    SentimentDay,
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
            toast.success("Bot registered successfully");
        },
        onError: (error) => {
            if (!(error instanceof PlanLimitError)) {
                toast.error("Something went wrong. Please try again.");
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
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.bots.detail(botId) });
            qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
            toast.success("Bot updated");
        },
        onError: () => toast.error("Something went wrong. Please try again."),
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
            toast.success("Bot deactivated");
        },
        onError: () => toast.error("Something went wrong. Please try again."),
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
            toast.success("Bot reactivated");
        },
        onError: () => toast.error("Something went wrong. Please try again."),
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
            toast.success("Bot permanently deleted");
        },
        onError: () => toast.error("Something went wrong. Please try again."),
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
        onError: () => toast.error("Something went wrong. Please try again."),
    });
}

export function useBotStyles(personaTemplate: string) {
    return useQuery({
        queryKey: queryKeys.bots.styles(personaTemplate),
        queryFn: async (): Promise<CommunicationStyleOption[]> => {
            try {
                if (personaTemplate === "SHANTAJOR" || personaTemplate === "CUSTOM") {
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
            toast.success("Config saved");
        },
        onError: () => toast.error("Something went wrong. Please try again."),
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
        onError: () => toast.error("Something went wrong. Please try again."),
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
        onError: () => toast.error("Something went wrong. Please try again."),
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