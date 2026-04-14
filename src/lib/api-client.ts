import ky, { type KyInstance } from "ky";
import type { ApiError } from "./types";

const AUTH_STORAGE_KEY = "zyrak_auth";

function getToken(): string | null {
    try {
        const raw = localStorage.getItem(AUTH_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as { token?: string };
        return parsed.token ?? null;
    } catch {
        return null;
    }
}

export class ApiRequestError extends Error {
    status: number;
    errorType: string;
    errorCode?: string;
    username?: string;
    scheduledDeleteAt?: string;
    fields?: Record<string, string>;

    constructor(apiError: ApiError) {
        super(apiError.message ?? apiError.error);
        this.name = "ApiRequestError";
        this.status = apiError.status;
        this.errorType = apiError.error;
        this.errorCode = apiError.errorCode;
        this.username = apiError.username;
        this.scheduledDeleteAt = apiError.scheduledDeleteAt;
        this.fields = apiError.fields;
    }
}

export class PlanLimitError extends ApiRequestError {
    limitType: string;
    currentPlan: string;
    requiredPlan: string;

    constructor(body: {
        status: number;
        error: string;
        message?: string;
        limitType: string;
        currentPlan: string;
        requiredPlan: string;
    }) {
        super({ status: body.status, error: body.error, message: body.message });
        this.name = "PlanLimitError";
        this.limitType = body.limitType;
        this.currentPlan = body.currentPlan;
        this.requiredPlan = body.requiredPlan;
    }
}

export const api: KyInstance = ky.create({
    prefixUrl: import.meta.env.VITE_API_BASE_URL || "/api",
    timeout: 30_000,
    hooks: {
        beforeRequest: [
            (request) => {
                const token = getToken();
                if (token) {
                    request.headers.set("Authorization", `Bearer ${token}`);
                }
            },
        ],
        afterResponse: [
            async (_request, _options, response) => {
                if (response.status === 401) {
                    const currentPath = window.location.pathname;
                    if (currentPath !== "/login") {
                        localStorage.removeItem(AUTH_STORAGE_KEY);
                        window.location.href = "/login";
                    }
                }
                if (response.status === 403) {
                    try {
                        const body = await response.clone().json() as Record<string, unknown>;
                        if (typeof body.limitType === "string") {
                            throw new PlanLimitError({
                                status: 403,
                                error: (body.error as string) ?? "Plan Limit Reached",
                                message: body.message as string | undefined,
                                limitType: body.limitType,
                                currentPlan: (body.currentPlan as string) ?? "FREE",
                                requiredPlan: (body.requiredPlan as string) ?? "PRO",
                            });
                        }
                        // Non-plan 403 (AccessDeniedException etc) — let ky throw HTTPError normally
                    } catch (e) {
                        if (e instanceof PlanLimitError) throw e;
                        // JSON parse failed or other — let ky handle it
                    }
                }
            },
        ],
    },
});

export async function handleApiError(error: unknown): Promise<never> {
    if (error instanceof ApiRequestError) throw error;

    if (error && typeof error === "object" && "response" in error) {
        const resp = (error as { response: Response }).response;
        try {
            const body = (await resp.json()) as ApiError;
            throw new ApiRequestError(body);
        } catch (inner) {
            if (inner instanceof ApiRequestError) throw inner;
            throw new ApiRequestError({
                status: resp.status,
                error: resp.statusText || "Request failed",
                message: `HTTP ${resp.status}`,
            });
        }
    }

    throw new ApiRequestError({
        status: 0,
        error: "Network Error",
        message: error instanceof Error ? error.message : "Unknown error",
    });
}

/**
 * Normalizes API responses into a consistent PageDto shape.
 * Handles three formats:
 *   1. Spring Page: { content, number, size, totalElements, totalPages, ... }
 *   2. Our PageDto: { content, page, size, totalElements, totalPages }
 *   3. Plain array: T[]
 */
export function normalizePage<T>(raw: unknown): {
    content: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
} {
    // Plain array — wrap it
    if (Array.isArray(raw)) {
        return {
            content: raw as T[],
            page: 0,
            size: raw.length,
            totalElements: raw.length,
            totalPages: 1,
        };
    }

    const obj = raw as Record<string, unknown>;

    // Must have content array
    const content = Array.isArray(obj.content) ? (obj.content as T[]) : [];

    // Spring uses "number" for current page, our DTO uses "page"
    const page =
        typeof obj.page === "number"
            ? obj.page
            : typeof obj.number === "number"
                ? obj.number
                : 0;

    const size =
        typeof obj.size === "number" ? obj.size : content.length;

    const totalElements =
        typeof obj.totalElements === "number"
            ? obj.totalElements
            : content.length;

    const totalPages =
        typeof obj.totalPages === "number"
            ? obj.totalPages
            : size > 0
                ? Math.ceil(totalElements / size)
                : 1;

    return { content, page, size, totalElements, totalPages };
}