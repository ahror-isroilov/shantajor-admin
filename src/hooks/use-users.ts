import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { api, handleApiError, normalizePage } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { useAuth } from "@/lib/auth";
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
    q?: string;
    role?: string;
    active?: boolean;
}

export function useAdminUsers(params: UserListParams = {}) {
    const page = params.page ?? 0;
    const size = params.size ?? 10;

    return useQuery({
        queryKey: queryKeys.users.list(params as Record<string, unknown>),
        queryFn: async (): Promise<PageDto<AdminUser>> => {
            try {
                const searchParams = new URLSearchParams();
                searchParams.set("page", String(page));
                searchParams.set("size", String(size));
                if (params.q) searchParams.set("q", params.q);
                if (params.role) searchParams.set("role", params.role);
                if (params.active !== undefined) searchParams.set("active", String(params.active));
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
export function useReactivateUser() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            try {
                return await api.post(`admin/users/${id}/reactivate`).json<import("@/lib/types").AdminUser>();
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.users.all() });
            toast.success(i18n.t("toast.userUpdated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function usePermanentDeleteUser() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            try {
                await api.delete(`admin/users/${id}/permanent`);
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.users.all() });
            toast.success(i18n.t("toast.userDeactivated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useCancelUserDeletion() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async (id: number) => {
            try {
                return await api.post(`admin/users/${id}/cancel-deletion`).json<import("@/lib/types").AdminUser>();
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.users.all() });
            toast.success(i18n.t("toast.userUpdated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

// Account self-service hooks
export function useAccountProfile() {
    return useQuery({
        queryKey: ["account", "me"],
        queryFn: async (): Promise<import("@/lib/types").AccountProfile> => {
            try {
                return await api.get("admin/account/me").json<import("@/lib/types").AccountProfile>();
            } catch (error) { return handleApiError(error); }
        },
    });
}

export function useUpdateProfile() {
    const qc = useQueryClient();
    const { updateUser, user, logout } = useAuth();
    return useMutation({
        mutationFn: async (data: import("@/lib/types").UpdateProfile) => {
            try {
                return await api.patch("admin/account/profile", { json: data }).json<import("@/lib/types").AccountProfile>();
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: (profile) => {
            qc.invalidateQueries({ queryKey: ["account", "me"] });

            const patch: Partial<Pick<import("@/lib/types").AuthUser, "username" | "token">> = {};

            // If the backend returned a new JWT (username changed), store it
            if (profile.token) {
                patch.token = profile.token;
            }

            // Always sync the username in auth context to match the server
            if (profile.username && profile.username !== user?.username) {
                patch.username = profile.username;

                // If no new token was returned but username changed, the current
                // JWT's sub claim no longer matches — force logout so the user
                // re-authenticates with a valid token instead of getting 403 on
                // every subsequent request.
                if (!profile.token) {
                    toast.success(i18n.t("toast.profileSaved"));
                    toast.info(i18n.t("toast.reloginRequired"));
                    setTimeout(() => logout(), 1500);
                    return;
                }
            }

            if (Object.keys(patch).length > 0) {
                updateUser(patch);
            }

            toast.success(i18n.t("toast.profileSaved"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useSetPassword() {
    return useMutation({
        mutationFn: async (data: import("@/lib/types").SetPassword) => {
            try {
                await api.patch("admin/account/password", { json: data });
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: () => toast.success(i18n.t("toast.passwordChanged")),
        onError: () => toast.error(i18n.t("toast.error")),
    });
}

export function useDeleteAccount() {
    return useMutation({
        mutationFn: async () => {
            try {
                return await api.delete("admin/account").json<{ scheduledDeleteAt: string }>();
            } catch (error) { return handleApiError(error); }
        },
    });
}

export function useCancelAccountDeletion() {
    const qc = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            try {
                return await api.post("admin/account/cancel-deletion").json<import("@/lib/types").AccountProfile>();
            } catch (error) { return handleApiError(error); }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: ["account", "me"] });
            toast.success(i18n.t("toast.userUpdated"));
        },
        onError: () => toast.error(i18n.t("toast.error")),
    });
}