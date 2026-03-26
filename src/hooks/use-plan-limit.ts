import { useState, useCallback } from "react";
import { PlanLimitError } from "@/lib/api-client";

export function usePlanLimit() {
    const [limitError, setLimitError] = useState<PlanLimitError | null>(null);

    const handleError = useCallback((error: unknown) => {
        if (error instanceof PlanLimitError) {
            setLimitError(error);
            return true;
        }
        return false;
    }, []);

    const clear = useCallback(() => setLimitError(null), []);

    return { limitError, handleError, clear };
}