import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { api, handleApiError, normalizePage } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
    AdminUser,
    CreateAdminUser,
    UpdateAdminUser,
    ChangePassword,
    PageDto,
} from "@/lib/types";

export interface UserListParams {
    page?: number;
    size?: number;
}

export function useAdminUsers(params: UserListParams = {}) {
    const page = params.page ?? 0;
    const size = params.size ?? 10;

    return useQuery({
        queryKey: queryKeys.users.list({ page, size }),
        queryFn: async (): Promise<PageDto<AdminUser>> => {
            try {
                const searchParams = new URLSearchParams();
                searchParams.set("page", String(page));
                searchParams.set("size", String(size));
                const raw = await api
                    .get("admin/users", { searchParams })
                    .json<unknown>();
                return normalizePage<AdminUser>(raw);
            } catch (error) {
                return handleApiError(error);
            }
        },
    });
}

export function useAdminUser(id: number) {
    return useQuery({
        queryKey: queryKeys.users.detail(id),
        queryFn: async (): Promise<AdminUser> => {
            try {
                return await api.get(`admin/users/${id}`).json<AdminUser>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!id,
    });
}

export function useCreateAdminUser() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: CreateAdminUser) => {
            try {
                return await api
                    .post("admin/users", { json: data })
                    .json<AdminUser>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.users.all() });
            toast.success(i18n.t("toast.userCreated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useUpdateAdminUser(id: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateAdminUser) => {
            try {
                return await api
                    .put(`admin/users/${id}`, { json: data })
                    .json<AdminUser>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.users.all() });
            qc.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
            toast.success(i18n.t("toast.userUpdated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useChangePassword(id: number) {
    return useMutation({
        mutationFn: async (data: ChangePassword) => {
            try {
                await api.patch(`admin/users/${id}/password`, { json: data });
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => toast.success(i18n.t("toast.passwordChanged")),
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useDeleteAdminUser() {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (id: number) => {
            try {
                await api.delete(`admin/users/${id}`);
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.users.all() });
            toast.success(i18n.t("toast.userDeactivated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}