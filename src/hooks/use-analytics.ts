import { useQuery } from "@tanstack/react-query";
import { api, handleApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { AnalyticsSummary } from "@/lib/types";

export function useAnalyticsSummary() {
    return useQuery({
        queryKey: queryKeys.analytics.summary(),
        queryFn: async (): Promise<AnalyticsSummary> => {
            try {
                return await api.get("admin/analytics/summary").json<AnalyticsSummary>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        staleTime: 60_000,
    });
}