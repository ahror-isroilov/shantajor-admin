import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { api, handleApiError, normalizePage } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
    MediaItem,
    CreateMedia,
    UpdateMedia,
    PageDto,
} from "@/lib/types";

export interface MediaFilters {
    type?: string;
    group?: string;
    active?: boolean;
    page?: number;
    size?: number;
}

export function useMediaList(filters: MediaFilters = {}) {
    return useQuery({
        queryKey: queryKeys.media.list(filters as Record<string, unknown>),
        queryFn: async (): Promise<PageDto<MediaItem>> => {
            try {
                const params = new URLSearchParams();
                if (filters.type) params.set("type", filters.type);
                if (filters.group) params.set("group", filters.group);
                if (filters.active !== undefined)
                    params.set("active", String(filters.active));
                params.set("page", String(filters.page ?? 0));
                params.set("size", String(filters.size ?? 20));

                const raw = await api
                    .get("admin/media", { searchParams: params })
                    .json<unknown>();
                return normalizePage<MediaItem>(raw);
            } catch (error) {
                return handleApiError(error);
            }
        },
    });
}

export function useMediaItem(id: number) {
    return useQuery({
        queryKey: queryKeys.media.detail(id),
        queryFn: async (): Promise<MediaItem> => {
            try {
                return await api.get(`admin/media/${id}`).json<MediaItem>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!id,
    });
}

export function useCreateMedia() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateMedia) => {
            try {
                return await api
                    .post("admin/media", { json: data })
                    .json<MediaItem>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.media.all() });
            toast.success(i18n.t("toast.mediaCreated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useUpdateMedia(id: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateMedia) => {
            try {
                return await api
                    .put(`admin/media/${id}`, { json: data })
                    .json<MediaItem>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.media.all() });
            qc.invalidateQueries({ queryKey: queryKeys.media.detail(id) });
            toast.success(i18n.t("toast.mediaUpdated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useDeleteMedia() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (id: number) => {
            try {
                await api.delete(`admin/media/${id}`);
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.media.all() });
            toast.success(i18n.t("toast.mediaDeactivated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}