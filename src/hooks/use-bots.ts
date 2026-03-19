import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, handleApiError, normalizePage } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import type {
  RegisteredBot,
  RegisteredBotDetail,
  RegisterBot,
  UpdateBot,
  BotGroupAssignment,
  AddGroup,
  VerifyGroupResponse,
  PageDto,
} from "@/lib/types";

export interface BotListParams {
  page?: number;
  size?: number;
}

export function useBots(params: BotListParams = {}) {
  const page = params.page ?? 0;
  const size = params.size ?? 10;

  return useQuery({
    queryKey: queryKeys.bots.list({ page, size }),
    queryFn: async (): Promise<PageDto<RegisteredBot>> => {
      try {
        const searchParams = new URLSearchParams();
        searchParams.set("page", String(page));
        searchParams.set("size", String(size));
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
    onError: (err: Error) => toast.error(err.message),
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
    onError: (err: Error) => toast.error(err.message),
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
      toast.success("Bot deleted");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useToggleBotStatus(botId: number) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      try {
        await api.put(`admin/bots/${botId}/status`);
      } catch (error) {
        return handleApiError(error);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.bots.detail(botId) });
      qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
      toast.success("Bot status updated");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useAddBotGroup(botId: number) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (data: AddGroup) => {
      try {
        return await api
          .post(`admin/bots/${botId}/groups`, { json: data })
          .json<BotGroupAssignment>();
      } catch (error) {
        return handleApiError(error);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.bots.detail(botId) });
      qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
      toast.success("Group added to bot");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useRemoveBotGroup(botId: number) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: number) => {
      try {
        await api.delete(`admin/bots/${botId}/groups/${groupId}`);
      } catch (error) {
        return handleApiError(error);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.bots.detail(botId) });
      qc.invalidateQueries({ queryKey: queryKeys.bots.all() });
      toast.success("Group removed from bot");
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useVerifyBotGroup(botId: number) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (groupId: number) => {
      try {
        return await api
          .post(`admin/bots/${botId}/groups/${groupId}/verify`)
          .json<VerifyGroupResponse>();
      } catch (error) {
        return handleApiError(error);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.bots.detail(botId) });
      qc.invalidateQueries({ queryKey: queryKeys.bots.unhealthy(botId) });
    },
    onError: (err: Error) => toast.error(err.message),
  });
}

export function useUnhealthyGroups(botId: number) {
  return useQuery({
    queryKey: queryKeys.bots.unhealthy(botId),
    queryFn: async (): Promise<BotGroupAssignment[]> => {
      try {
        return await api
          .get(`admin/bots/${botId}/groups/unhealthy`)
          .json<BotGroupAssignment[]>();
      } catch (error) {
        return handleApiError(error);
      }
    },
    enabled: !!botId,
  });
}
