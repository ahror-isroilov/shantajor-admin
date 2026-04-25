import { useQuery } from "@tanstack/react-query";
import { api, handleApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { PlatformAnalytics } from "@/lib/types";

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
        queryKey: ["analytics", "gemini-keys"],
        queryFn: async (): Promise<import("@/lib/types").KeyStat[]> => {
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