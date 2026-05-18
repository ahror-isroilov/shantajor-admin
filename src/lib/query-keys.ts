export const queryKeys = {
    analytics: {
        summary: () => ["analytics", "summary"] as const,
        platform: () => ["analytics", "platform"] as const,
        geminiKeys: () => ["analytics", "gemini-keys"] as const,
        geminiKeysDetail: () => ["analytics", "gemini-keys-detail"] as const,
        creditUsage: (days: number) => ["analytics", "credit-usage", days] as const,
    },

    groups: {
        all: () => ["groups"] as const,
        list: (params: Record<string, unknown>) =>
            ["groups", "list", params] as const,
        detail: (groupId: number) => ["groups", groupId] as const,
        config: (groupId: number) => ["groups", groupId, "config"] as const,
        directives: (groupId: number) =>
            ["groups", groupId, "directives"] as const,
        members: (groupId: number) => ["groups", groupId, "members"] as const,
        admins: (groupId: number) => ["groups", groupId, "admins"] as const,
        toolSettings: (groupId: number) => ["groups", groupId, "tool-settings"] as const,
        membersList: (groupId: number, params: Record<string, unknown>) =>
            ["groups", groupId, "members", "list", params] as const,
    },

    media: {
        all: () => ["media"] as const,
        list: (filters: Record<string, unknown>) =>
            ["media", "list", filters] as const,
        detail: (id: number) => ["media", id] as const,
    },

    bots: {
        all: () => ["bots"] as const,
        list: (params: Record<string, unknown>) =>
            ["bots", "list", params] as const,
        detail: (botId: number) => ["bots", botId] as const,
        setupInstructions: (botId: number) =>
            ["bots", botId, "setup-instructions"] as const,
        styles: (personaTemplate: string) =>
            ["bots", "styles", personaTemplate] as const,
        knowledge: (botId: number) => ["bots", botId, "knowledge"] as const,
        knowledgePage: (botId: number, category: string, page: number) =>
            ["bots", botId, "knowledge", category, page] as const,
        knowledgeSummary: (botId: number) =>
            ["bots", botId, "knowledge", "summary"] as const,
        insights: (botId: number) => ["bots", botId, "insights"] as const,
        insightsSummary: (botId: number, days: number) =>
            ["bots", botId, "insights", "summary", days] as const,
        insightsUnanswered: (botId: number, days: number) =>
            ["bots", botId, "insights", "unanswered", days] as const,
        insightsTopQuestions: (botId: number, days: number) =>
            ["bots", botId, "insights", "top-questions", days] as const,
        insightsHandoff: (botId: number, days: number) =>
            ["bots", botId, "insights", "handoff", days] as const,
        insightsSentiment: (botId: number, days: number) =>
            ["bots", botId, "insights", "sentiment", days] as const,
    },

    users: {
        all: () => ["users"] as const,
        list: (params: Record<string, unknown>) =>
            ["users", "list", params] as const,
        detail: (id: number) => ["users", id] as const,
    },

    subscriptions: {
        my: () => ["subscriptions", "my"] as const,
        history: () => ["subscriptions", "my", "history"] as const,
        all: () => ["subscriptions"] as const,
        owner: (ownerId: number) => ["subscriptions", ownerId] as const,
    },
} as const;