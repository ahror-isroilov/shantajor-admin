import { useQuery } from "@tanstack/react-query";
import { api, handleApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { PlatformAnalytics, KeyStat, ApiKeyDetail, CreditUsage } from "@/lib/types";

export function usePlatformAnalytics() {
    return useQuery({
        queryKey: queryKeys.analytics.platform(),
        queryFn: async (): Promise<PlatformAnalytics> => {
            try {
                return await api.get("admin/analytics/platform").json<PlatformAnalytics>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        staleTime: 1000 * 60 * 2,
        refetchInterval: 1000 * 60 * 5,
    });
}

export function useGeminiKeys() {
    return useQuery({
        queryKey: queryKeys.analytics.geminiKeys(),
        queryFn: async (): Promise<KeyStat[]> => {
            try {
                return await api.get("admin/analytics/gemini-keys").json();
            } catch (error) {
                return handleApiError(error);
            }
        },
        staleTime: 0,
        refetchInterval: 10_000,
    });
}

export function useGeminiKeysDetail() {
    return useQuery({
        queryKey: queryKeys.analytics.geminiKeysDetail(),
        queryFn: async (): Promise<ApiKeyDetail[]> => {
            try {
                return await api.get("admin/analytics/gemini-keys/detail").json();
            } catch (error) {
                return handleApiError(error);
            }
        },
        staleTime: 30_000,
        refetchInterval: 60_000,
    });
}

export function useCreditUsage(days: number = 30) {
    return useQuery({
        queryKey: queryKeys.analytics.creditUsage(days),
        queryFn: async (): Promise<CreditUsage> => {
            try {
                return await api.get(`admin/analytics/credit-usage?days=${days}`).json();
            } catch (error) {
                return handleApiError(error);
            }
        },
        staleTime: 5 * 60_000,
        refetchInterval: 5 * 60_000,
    });
}