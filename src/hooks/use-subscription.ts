import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { api, handleApiError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type { Subscription } from "@/lib/types";

export function useMySubscription() {
    return useQuery({
        queryKey: queryKeys.subscriptions.my(),
        queryFn: async (): Promise<Subscription> => {
            try {
                return await api.get("admin/subscriptions/my").json<Subscription>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: true,
    });
}

export function useSubscriptionHistory() {
    return useQuery({
        queryKey: queryKeys.subscriptions.history(),
        queryFn: async (): Promise<Subscription[]> => {
            try {
                return await api.get("admin/subscriptions/my/history").json<Subscription[]>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        staleTime: 0,
        gcTime: 0,
        refetchOnWindowFocus: true,
    });
}

export function useOwnerSubscription(ownerId: number | null) {
    return useQuery({
        queryKey: queryKeys.subscriptions.owner(ownerId ?? 0),
        queryFn: async (): Promise<Subscription> => {
            try {
                return await api.get(`admin/subscriptions/${ownerId}`).json<Subscription>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!ownerId,
        staleTime: 0,
        gcTime: 0,
    });
}

export function useAssignSubscription(ownerId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (payload: {
            plan: string;
            expiresAt?: string | null;
            notes?: string | null;
        }): Promise<Subscription> => {
            try {
                return await api
                    .post(`admin/subscriptions/${ownerId}/assign`, { json: payload })
                    .json<Subscription>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: async () => {
            await Promise.all([
                qc.resetQueries({ queryKey: queryKeys.subscriptions.my() }),
                qc.resetQueries({ queryKey: queryKeys.subscriptions.history() }),
                qc.resetQueries({ queryKey: queryKeys.subscriptions.owner(ownerId) }),
                qc.resetQueries({ queryKey: queryKeys.subscriptions.all() }),
            ]);
            toast.success(i18n.t("toast.subscriptionAssigned"));
        },
        onError: () => toast.error(i18n.t("toast.subscriptionAssignFailed")),
    });
}

export function useCancelSubscription(ownerId: number) {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (): Promise<void> => {
            try {
                await api.post(`admin/subscriptions/${ownerId}/cancel`);
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: async () => {
            await Promise.all([
                qc.resetQueries({ queryKey: queryKeys.subscriptions.my() }),
                qc.resetQueries({ queryKey: queryKeys.subscriptions.history() }),
                qc.resetQueries({ queryKey: queryKeys.subscriptions.owner(ownerId) }),
                qc.resetQueries({ queryKey: queryKeys.subscriptions.all() }),
            ]);
            toast.success(i18n.t("toast.subscriptionCancelled"));
        },
        onError: () => toast.error(i18n.t("toast.subscriptionCancelFailed")),
    });
}