import { z } from "zod";

export const AdminRole = z.enum(["SUPER_ADMIN", "OWNER"]);

export const Plan = z.enum(["FREE", "PRO", "BUSINESS", "ENTERPRISE"]);

export const Locale = z.enum(["uz", "ru"]);

export const MoodValue = z.enum([
    "neutral",
    "amused",
    "engaged",
    "bored",
    "annoyed",
    "tired",
]);

export const MediaTypeEnum = z.enum(["ST", "GIF", "VOICE"]);

export const MediaGroupEnum = z.enum([
    "lmao",
    "roast",
    "cringe",
    "clown",
    "fire",
    "respect",
    "award",
    "aura",
    "npc",
    "malades",
    "sad",
    "wtf",
    "awkward",
    "excited",
    "weird",
    "agree",
    "disgusted",
    "disappointed",
    "politician",
]);

export const PersonaTemplate = z.enum([
    "ZYRAK",
    "BUSINESS_ASSISTANT",
    "COMMUNITY_MANAGER",
    "CUSTOM",
]);

export const OnboardingStatus = z.enum([
    "pending",
    "healthy",
    "warning",
    "blocked",
]);


export const LoginRequestSchema = z.object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
});

export const LoginResponseSchema = z.object({
    token: z.string(),
    username: z.string(),
    role: AdminRole,
    ownerId: z.number().nullable(),
    plan: Plan.default("FREE"),
    locale: Locale.default("uz"),
    isNewUser: z.boolean().default(false),
    telegramName: z.string().nullable().default(null),
});

export const TelegramLoginRequestSchema = z.object({
    id: z.number(),
    firstName: z.string(),
    lastName: z.string().optional(),
    username: z.string().optional(),
    photoUrl: z.string().optional(),
    authDate: z.number(),
    hash: z.string(),
});

export const MiniAppLoginRequestSchema = z.object({
    initData: z.string().min(1),
});


export const PlanLimitsSchema = z.object({
    maxGroups: z.number(),
    maxBots: z.number(),
    responseRateCap: z.number(),
    canUseDirectives: z.boolean(),
    canUsePersonaTypes: z.boolean(),
    canUseCustomPersona: z.boolean(),
    canUseBotAnalytics: z.boolean(),
});

export const AnalyticsSummarySchema = z.object({
    totalGroups: z.number(),
    activeGroups: z.number(),
    totalMembers: z.number(),
    activeDirectives: z.number(),
    registeredBots: z.number(),
    assignedBots: z.number(),
    moodDistribution: z.record(z.string(), z.number()),
    plan: Plan.optional(),
    planLimits: PlanLimitsSchema.optional(),
});


export const TokenUsageSchema = z.object({
    tokensUsed24h: z.number(),
    tokenBudget24h: z.number(),
    usagePct: z.number(),
    inCooldown: z.boolean(),
    cooldownRemainingMs: z.number(),
});

export const ModelUsageSchema = z.object({
    modelId: z.string(),
    promptTokens: z.number(),
    outputTokens: z.number(),
    searchTokens: z.number(),
    callCount: z.number(),
    estimatedCostUsd: z.number(),
});

export const KeyStatSchema = z.object({
    keyHash: z.string(),
    rpm: z.number(),
    rpmLimit: z.number(),
    inFlight: z.number(),
    backingOff: z.boolean(),
    backOffRemainingMs: z.number(),
    promptTokens24h: z.number(),
    outputTokens24h: z.number(),
    circuitState: z.string().optional(),
    totalCostUsd24h: z.number().optional().default(0),
    modelBreakdown: z.array(ModelUsageSchema).optional().default([]),
});

export const ApiKeyDetailSchema = KeyStatSchema.extend({
    projectedCostUsdMonth: z.number(),
});

export const CreditDaySchema = z.object({
    date: z.string(),
    promptTokens: z.number(),
    outputTokens: z.number(),
    searchTokens: z.number(),
    callCount: z.number(),
    costUsd: z.number(),
});

export const CreditUsageSchema = z.object({
    totalCostUsd: z.number(),
    avgDailyCostUsd: z.number(),
    projectedMonthlyUsd: z.number(),
    days: z.array(CreditDaySchema),
});

export const TopOwnerSchema = z.object({
    ownerId: z.number(),
    displayName: z.string(),
    groupCount: z.number(),
    memberCount: z.number(),
    lastActivity: z.string().nullable(),
});

export const PlatformAnalyticsSchema = z.object({
    totalOwners: z.number(),
    newOwnersLast7d: z.number(),
    newOwnersLast30d: z.number(),
    telegramLoginCount: z.number(),
    classicLoginCount: z.number(),
    totalGroups: z.number(),
    activeGroups: z.number(),
    groupsAddedLast7d: z.number(),
    groupsAddedLast30d: z.number(),
    groupsLastActiveLast24h: z.number(),
    groupsLastActiveLast7d: z.number(),
    blockedGroups: z.number(),
    totalMembers: z.number(),
    planDistribution: z.record(z.string(), z.number()),
    expiringNext7d: z.number(),
    totalRegisteredBots: z.number(),
    assignedBots: z.number(),
    healthyBots: z.number(),
    warningBots: z.number(),
    blockedBots: z.number(),
    botsAddedLast7d: z.number(),
    totalInteractions7d: z.number(),
    answeredRatePct7d: z.number(),
    handoffRatePct7d: z.number(),
    intentDistribution7d: z.record(z.string(), z.number()),
    topOwners: z.array(TopOwnerSchema),
    geminiKeys: z.array(KeyStatSchema).optional().default([]),
});

export const SubscriptionSchema = z.object({
    id: z.number(),
    plan: Plan,
    status: z.string(),
    startedAt: z.string(),
    expiresAt: z.string().nullable(),
    notes: z.string().nullable(),
    limits: PlanLimitsSchema,
});


export const GroupSummarySchema = z.object({
    groupId: z.number(),
    title: z.string(),
    active: z.boolean(),
    memberCount: z.number(),
    currentMood: MoodValue,
    energy: z.number(),
    activeDirectives: z.number(),
    lastActiveAt: z.string().nullable(),
    onboardingStatus: OnboardingStatus.optional().default("pending"),
    onboardingNotes: z.string().nullable().optional(),
    lastVerifiedAt: z.string().nullable().optional(),
    tokenUsage: TokenUsageSchema.nullable().optional(),
});

export const GroupDetailSchema = GroupSummarySchema.extend({
    fixSteps: z.array(z.string()).optional().default([]),
});

export const GroupTelegramAdminSchema = z.object({
    telegramUserId: z.number(),
    role: z.enum(["creator", "administrator"]),
    syncedAt: z.string(),
});

export const GroupVerifyResponseSchema = z.object({
    groupId: z.number(),
    groupTitle: z.string(),
    status: OnboardingStatus,
    notes: z.string().nullable(),
    fixSteps: z.array(z.string()),
    checkedAt: z.string(),
});

export const GroupConfigSchema = z.object({
    botName: z.string(),
    baseMood: MoodValue,
    responseRate: z.number(),
    customPrompt: z.string().nullable(),
});

export const UpdateGroupConfigSchema = z.object({
    baseMood: MoodValue.optional(),
    responseRate: z.number().min(0).max(100).optional(),
    customPrompt: z.string().optional(),
});

export const UpdateGroupStatusSchema = z.object({
    active: z.boolean(),
});

export const BotMoodSchema = z.object({
    mood: MoodValue,
    energy: z.number(),
    reason: z.string().nullable(),
    updatedAt: z.string(),
});

export const DirectiveSummarySchema = z.object({
    id: z.number(),
    directive: z.string(),
    rawText: z.string(),
    active: z.boolean(),
    issuedAt: z.string(),
    expiresAt: z.string().nullable(),
    revokedAt: z.string().nullable(),
});

export const MemberProfileSchema = z.object({
    groupId: z.number(),
    userId: z.number(),
    name: z.string().nullable(),
    username: z.string().nullable().optional(),
    traits: z.string().nullable(),
    botAttitude: z.string().nullable(),
    speechStyle: z.string().nullable(),
    catchphrases: z.string().nullable(),
    jokePatterns: z.string().nullable(),
    lastUpdated: z.string().nullable(),
});


export const MediaItemSchema = z.object({
    id: z.number(),
    type: MediaTypeEnum,
    group: MediaGroupEnum,
    fileId: z.string(),
    description: z.string().nullable(),
    active: z.boolean(),
});

export const CreateMediaSchema = z.object({
    type: MediaTypeEnum,
    group: MediaGroupEnum,
    fileId: z.string().min(1, "File ID is required"),
    description: z.string().optional(),
});

export const UpdateMediaSchema = z.object({
    type: MediaTypeEnum.optional(),
    group: MediaGroupEnum.optional(),
    description: z.string().optional(),
});


export const CommunicationStyle = z.enum([
    "FRIENDLY",
    "PROFESSIONAL",
    "CONCISE",
    "ENTHUSIASTIC",
    "WARM",
]);

export const KnowledgeCategory = z.enum([
    "PRODUCT",
    "FAQ",
    "POLICY",
    "HOURS",
    "CONTACT",
]);

export const CommunicationStyleOptionSchema = z.object({
    value: CommunicationStyle,
    displayName: z.string(),
});

export const KnowledgeSource = z.enum(["MANUAL", "IMPORT", "API"]);

export const KnowledgeItemSchema = z.object({
    id: z.number(),
    category: KnowledgeCategory,
    itemKey: z.string(),
    itemValue: z.string(),
    expiresAt: z.string().nullable().optional(),
    source: KnowledgeSource.optional(),
});

export const KnowledgeCategorySummarySchema = z.object({
    category: KnowledgeCategory,
    count: z.number(),
});

export const KnowledgeSummarySchema = z.object({
    categories: z.array(KnowledgeCategorySummarySchema),
    totalItems: z.number(),
});

export const UpsertKnowledgeSchema = z.object({
    category: KnowledgeCategory,
    itemKey: z.string().min(1, "Key is required"),
    itemValue: z.string().min(1, "Value is required"),
    expiresAt: z.string().nullable().optional(),
});

export const ImportJobErrorSchema = z.object({
    row: z.number(),
    key: z.string().nullable().optional(),
    reason: z.string(),
});

export const ImportJobSchema = z.object({
    jobId: z.string(),
    status: z.enum(["QUEUED", "PROCESSING", "COMPLETED", "FAILED"]),
    imported: z.number().nullable().optional(),
    skipped: z.number().nullable().optional(),
    failed: z.number().nullable().optional(),
    total: z.number().nullable().optional(),
    errors: z.array(ImportJobErrorSchema).optional(),
    errorMessage: z.string().nullable().optional(),
    startedAt: z.string(),
    completedAt: z.string().nullable().optional(),
});

export const BotConfigSchema = z.object({
    communicationStyle: CommunicationStyle.nullable().optional(),
    businessName: z.string().optional(),
    businessDescription: z.string().optional(),
    escalationContact: z.string().optional(),
    customInstructions: z.string().optional(),
    chitChatMode: z.boolean().nullable().optional(),
    responseRate: z.number().min(0).max(100).nullable().optional(),
    dmRepliesEnabled: z.boolean().optional(),
});

export const ManagedCreationLinkResponseSchema = z.object({
    link: z.string(),
    pendingId: z.string(),
});

export const PendingPollResponseSchema = z.object({
    status: z.enum(["pending", "ready"]),
    botId: z.number().optional(),
});

export const RegisteredBotSchema = z.object({
    id: z.number(),
    botUsername: z.string(),
    botName: z.string(),
    personaTemplate: PersonaTemplate,
    active: z.boolean(),
    groupId: z.number().nullable(),
    groupTitle: z.string().nullable(),
    onboardingStatus: OnboardingStatus,
    registeredAt: z.string(),
    personaIcon: z.string().nullable().optional(),
    personaColor: z.string().nullable().optional(),
    personaDescription: z.string().nullable().optional(),
    tokenUsage: TokenUsageSchema.nullable().optional(),
    managedBotSource: z.boolean().optional().default(false),
    dmRepliesEnabled: z.boolean().optional().default(false),
});

export const RegisteredBotDetailSchema = z.object({
    id: z.number(),
    botUsername: z.string(),
    botName: z.string(),
    personaTemplate: PersonaTemplate,
    active: z.boolean(),
    groupId: z.number().nullable(),
    groupTitle: z.string().nullable(),
    groupActive: z.boolean().nullable(),
    onboardingStatus: OnboardingStatus,
    onboardingNotes: z.string().nullable(),
    fixSteps: z.array(z.string()),
    lastVerifiedAt: z.string().nullable(),
    registeredAt: z.string(),
    communicationStyle: CommunicationStyle.nullable().optional(),
    businessName: z.string().nullable().optional(),
    businessDescription: z.string().nullable().optional(),
    escalationContact: z.string().nullable().optional(),
    customInstructions: z.string().nullable().optional(),
    // Custom persona fields (null for non-CUSTOM personas)
    personaDescription: z.string().nullable().optional(),
    personaIcon: z.string().nullable().optional(),
    personaColor: z.string().nullable().optional(),
    // Chit-chat mode fields (only meaningful for CUSTOM persona)
    chitChatMode: z.boolean().optional().default(false),
    responseRate: z.number().min(0).max(100).optional().default(50),
    managedBotSource: z.boolean().optional().default(false),
    dmRepliesEnabled: z.boolean().optional().default(false),
});

export const OptimizePersonaDescriptionSchema = z.object({
    description: z.string().min(1),
});

export const OptimizePersonaDescriptionResponseSchema = z.object({
    optimizedDescription: z.string(),
});

export const GeneratePersonaSchema = z.object({
    description: z.string().min(1),
});

export const RegisterBotSchema = z.object({
    plainToken: z.string().min(1, "Bot token is required"),
    personaTemplate: PersonaTemplate,
    ownerId: z.number().nullable().optional(),
});

export const UpdateBotSchema = z.object({
    personaTemplate: PersonaTemplate,
});

export const SetupInstructionsSchema = z.object({
    botUsername: z.string(),
    botName: z.string(),
    steps: z.array(z.string()),
});

export const VerifyBotResponseSchema = z.object({
    status: OnboardingStatus,
    notes: z.string().nullable(),
    fixSteps: z.array(z.string()),
    checkedAt: z.string(),
});

// Kept for type compatibility — no longer used for group assignments
export const BotGroupAssignmentSchema = z.object({
    id: z.number(),
    groupId: z.number(),
    groupTitle: z.string().nullable(),
    onboardingStatus: OnboardingStatus,
    onboardingNotes: z.string().nullable(),
    lastCheckedAt: z.string().nullable(),
    addedAt: z.string(),
});

export const AddGroupSchema = z.object({
    groupId: z.number({ required_error: "Group ID is required" }),
});

export const VerifyGroupResponseSchema = VerifyBotResponseSchema;


export const AdminUserSchema = z.object({
    id: z.number(),
    username: z.string(),
    displayName: z.string().optional().nullable(),
    role: AdminRole,
    ownerId: z.number().nullable(),
    active: z.boolean(),
    telegramId: z.number().nullable().optional(),
    telegramName: z.string().nullable().optional(),
    hasPassword: z.boolean().optional(),
    scheduledDeleteAt: z.string().nullable().optional(),
    createdAt: z.string(),
});

export const AccountProfileSchema = z.object({
    id: z.number(),
    username: z.string(),
    displayName: z.string().nullable().optional(),
    role: AdminRole,
    ownerId: z.number().nullable(),
    plan: Plan.default("FREE"),
    locale: Locale.default("uz"),
    authType: z.enum(["TELEGRAM", "CLASSIC"]),
    telegramId: z.number().nullable().optional(),
    telegramName: z.string().nullable().optional(),
    hasPassword: z.boolean(),
    scheduledDeleteAt: z.string().nullable().optional(),
    createdAt: z.string(),
    token: z.string().optional(),
});

export const UpdateProfileSchema = z.object({
    displayName: z.string().max(200).optional(),
    username: z.string().min(3).max(100).optional(),
});

export const SetPasswordSchema = z.object({
    currentPassword: z.string().optional(),
    newPassword: z.string().min(8, "Min 8 characters"),
});

export const CreateAdminUserSchema = z.object({
    username: z.string().min(3, "Min 3 characters"),
    password: z.string().min(6, "Min 6 characters"),
    role: AdminRole,
    ownerId: z.number().nullable().optional(),
});

export const UpdateAdminUserSchema = z.object({
    role: AdminRole.optional(),
    ownerId: z.number().nullable().optional(),
    active: z.boolean().optional(),
    displayName: z.string().nullable().optional(),
    username: z.string().min(3).max(100).optional(),
});

export const ChangePasswordSchema = z.object({
    password: z.string().min(6, "Min 6 characters"),
});


export function pageSchema<T extends z.ZodTypeAny>(itemSchema: T) {
    return z.object({
        content: z.array(itemSchema),
        page: z.number(),
        size: z.number(),
        totalElements: z.number(),
        totalPages: z.number(),
    });
}

export const MediaPageSchema = pageSchema(MediaItemSchema);


export const ApiErrorSchema = z.object({
    status: z.number(),
    error: z.string(),
    errorCode: z.string().optional(),
    message: z.string().optional(),
    username: z.string().optional(),
    scheduledDeleteAt: z.string().optional(),
    fields: z.record(z.string(), z.string()).optional(),
    timestamp: z.string().optional(),
});


export const InsightsSummarySchema = z.object({
    totalInteractions: z.number(),
    unansweredCount: z.number(),
    pendingHandoffCount: z.number(),
    positiveRatePct: z.number(),
    since: z.string(),
});

export const UnansweredMessageSchema = z.object({
    id: z.number(),
    messageText: z.string(),
    userName: z.string(),
    sentiment: z.string(),
    messageLink: z.string().nullable(),
    occurredAt: z.string(),
});

export const TopQuestionSchema = z.object({
    messageText: z.string(),
    count: z.number(),
});

export const HandoffMessageSchema = z.object({
    id: z.number(),
    messageText: z.string(),
    userName: z.string(),
    userId: z.number(),
    sentiment: z.string(),
    messageLink: z.string().nullable(),
    occurredAt: z.string(),
});

export const SentimentDaySchema = z.object({
    date: z.string(),
    positive: z.number(),
    neutral: z.number(),
    negative: z.number(),
    frustrated: z.number(),
});