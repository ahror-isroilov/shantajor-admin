import { useQuery, useInfiniteQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { api, handleApiError, normalizePage, PlanLimitError } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
    GroupSummary,
    GroupDetail,
    GroupConfig,
    UpdateGroupConfig,
    GroupVerifyResponse,
    GroupToolSettings,
    DirectiveSummary,
    MemberProfile,
    GroupTelegramAdmin,
    PageDto,
} from "@/lib/types";

export interface GroupListParams {
    page?: number;
    size?: number;
}

export function useGroups(params: GroupListParams = {}) {
    const page = params.page ?? 0;
    const size = params.size ?? 10;

    return useQuery({
        queryKey: queryKeys.groups.list({ page, size }),
        queryFn: async (): Promise<PageDto<GroupSummary>> => {
            try {
                const searchParams = new URLSearchParams();
                searchParams.set("page", String(page));
                searchParams.set("size", String(size));
                const raw = await api
                    .get("admin/groups", { searchParams })
                    .json<unknown>();
                return normalizePage<GroupSummary>(raw);
            } catch (error) {
                return handleApiError(error);
            }
        },
        // Keep the current list visible while a larger "load more" page fetches,
        // so the mobile list grows smoothly instead of flashing skeletons.
        placeholderData: keepPreviousData,
    });
}

export function useGroupDetail(groupId: number) {
    return useQuery({
        queryKey: queryKeys.groups.detail(groupId),
        queryFn: async (): Promise<GroupDetail> => {
            try {
                return await api.get(`admin/groups/${groupId}`).json<GroupDetail>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!groupId,
    });
}

export function useGroupConfig(groupId: number) {
    return useQuery({
        queryKey: queryKeys.groups.config(groupId),
        queryFn: async (): Promise<GroupConfig> => {
            try {
                return await api
                    .get(`admin/groups/${groupId}/config`)
                    .json<GroupConfig>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!groupId,
    });
}

export function useUpdateGroupConfig(groupId: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: UpdateGroupConfig) => {
            try {
                return await api
                    .put(`admin/groups/${groupId}/config`, { json: data })
                    .json<GroupConfig>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.groups.config(groupId) });
            qc.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
            toast.success(i18n.t("toast.groupConfigUpdated"));
        },
        onError: () => toast.error(i18n.t("toast.groupConfigFailed")),
    });
}

export function useToggleGroupStatus(groupId: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (active: boolean) => {
            try {
                return await api
                    .patch(`admin/groups/${groupId}/status`, { json: { active } })
                    .json();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.groups.all() });
            qc.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
            toast.success(i18n.t("toast.groupStatusUpdated"));
        },
        // PlanLimitError is rethrown for the caller to handle; other errors are silent (caller shows UI message)
        onError: (error) => {
            if (error instanceof PlanLimitError) throw error;
        },
    });
}

export function useVerifyGroup(groupId: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (): Promise<GroupVerifyResponse> => {
            try {
                return await api
                    .post(`admin/groups/${groupId}/verify`)
                    .json<GroupVerifyResponse>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: () => {
            qc.invalidateQueries({ queryKey: queryKeys.groups.detail(groupId) });
            qc.invalidateQueries({ queryKey: queryKeys.groups.all() });
        },
        onError: () => toast.error(i18n.t("toast.healthCheckFailed")),
    });
}

export function useGroupDirectives(groupId: number) {
    return useQuery({
        queryKey: queryKeys.groups.directives(groupId),
        queryFn: async (): Promise<DirectiveSummary[]> => {
            try {
                return await api
                    .get(`admin/groups/${groupId}/directives`)
                    .json<DirectiveSummary[]>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!groupId,
    });
}

export interface MemberListParams {
    page?: number;
    size?: number;
}

export function useGroupMembers(groupId: number, params: MemberListParams = {}) {
    const page = params.page ?? 0;
    const size = params.size ?? 10;

    return useQuery({
        queryKey: queryKeys.groups.membersList(groupId, { page, size }),
        queryFn: async (): Promise<PageDto<MemberProfile>> => {
            try {
                const searchParams = new URLSearchParams();
                searchParams.set("page", String(page));
                searchParams.set("size", String(size));
                const raw = await api
                    .get(`admin/groups/${groupId}/members`, { searchParams })
                    .json<unknown>();
                return normalizePage<MemberProfile>(raw);
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!groupId,
    });
}

export function useInfiniteGroupMembers(groupId: number) {
    return useInfiniteQuery({
        queryKey: [...queryKeys.groups.members(groupId), "infinite"],
        queryFn: async ({ pageParam = 0 }): Promise<PageDto<MemberProfile>> => {
            try {
                const searchParams = new URLSearchParams();
                searchParams.set("page", String(pageParam));
                searchParams.set("size", "15");
                const raw = await api
                    .get(`admin/groups/${groupId}/members`, { searchParams })
                    .json<unknown>();
                return normalizePage<MemberProfile>(raw);
            } catch (error) {
                return handleApiError(error);
            }
        },
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
            if (lastPage.page + 1 < lastPage.totalPages) {
                return lastPage.page + 1;
            }
            return undefined;
        },
        enabled: !!groupId,
    });
}

export function useGroupAdmins(groupId: number) {
    return useQuery({
        queryKey: queryKeys.groups.admins(groupId),
        queryFn: async (): Promise<GroupTelegramAdmin[]> => {
            try {
                return await api
                    .get(`admin/groups/${groupId}/admins`)
                    .json<GroupTelegramAdmin[]>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!groupId,
    });
}

export function useGroupToolSettings(groupId: number) {
    return useQuery({
        queryKey: queryKeys.groups.toolSettings(groupId),
        queryFn: async (): Promise<GroupToolSettings> => {
            try {
                return await api
                    .get(`admin/groups/${groupId}/tool-settings`)
                    .json<GroupToolSettings>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        enabled: !!groupId,
    });
}

export function useUpdateGroupToolSettings(groupId: number) {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: async (data: GroupToolSettings): Promise<GroupToolSettings> => {
            try {
                return await api
                    .put(`admin/groups/${groupId}/tool-settings`, { json: data })
                    .json<GroupToolSettings>();
            } catch (error) {
                return handleApiError(error);
            }
        },
        onSuccess: (updated) => {
            qc.setQueryData(queryKeys.groups.toolSettings(groupId), updated);
        },
        onError: () => toast.error(i18n.t("toast.toolSettingsFailed")),
    });
}