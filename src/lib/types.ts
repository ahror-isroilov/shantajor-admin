import { z } from "zod";
import {
    AdminRole,
    Plan,
    Locale,
    MoodValue,
    MediaTypeEnum,
    MediaGroupEnum,
    OnboardingStatus,
    PersonaTemplate,
    CommunicationStyle,
    KnowledgeCategory,
    KnowledgeSource,
    CommunicationStyleOptionSchema,
    KnowledgeItemSchema,
    KnowledgeSummarySchema,
    UpsertKnowledgeSchema,
    ImportJobSchema,
    ImportJobErrorSchema,
    BotConfigSchema,
    LoginRequestSchema,
    LoginResponseSchema,
    TelegramLoginRequestSchema,
    MiniAppLoginRequestSchema,
    AnalyticsSummarySchema,
    PlatformAnalyticsSchema,
    TokenUsageSchema,
    KeyStatSchema,
    ModelUsageSchema,
    ApiKeyDetailSchema,
    CreditUsageSchema,
    CreditDaySchema,
    TopOwnerSchema,
    PlanLimitsSchema,
    SubscriptionSchema,
    GroupSummarySchema,
    GroupDetailSchema,
    GroupTelegramAdminSchema,
    GroupConfigSchema,
    UpdateGroupConfigSchema,
    UpdateGroupStatusSchema,
    DirectiveSummarySchema,
    MemberProfileSchema,
    MediaItemSchema,
    CreateMediaSchema,
    UpdateMediaSchema,
    MediaPageSchema,
    RegisteredBotSchema,
    RegisteredBotDetailSchema,
    ManagedCreationLinkResponseSchema,
    PendingPollResponseSchema,
    RegisterBotSchema,
    UpdateBotSchema,
    SetupInstructionsSchema,
    VerifyBotResponseSchema,
    OptimizePersonaDescriptionSchema,
    OptimizePersonaDescriptionResponseSchema,
    GeneratePersonaSchema,
    InsightsSummarySchema,
    UnansweredMessageSchema,
    TopQuestionSchema,
    HandoffMessageSchema,
    SentimentDaySchema,
    GroupVerifyResponseSchema,
    GroupToolSettingsSchema,
    AdminUserSchema,
    AccountProfileSchema,
    UpdateProfileSchema,
    SetPasswordSchema,
    CreateAdminUserSchema,
    UpdateAdminUserSchema,
    ChangePasswordSchema,
    ApiErrorSchema,
} from "./schemas";

// Enums
export type AdminRole = z.infer<typeof AdminRole>;
export type Plan = z.infer<typeof Plan>;
export type Locale = z.infer<typeof Locale>;
export type MoodValue = z.infer<typeof MoodValue>;
export type MediaType = z.infer<typeof MediaTypeEnum>;
export type MediaGroup = z.infer<typeof MediaGroupEnum>;
export type OnboardingStatus = z.infer<typeof OnboardingStatus>;
export type PersonaTemplate = z.infer<typeof PersonaTemplate>;
export type CommunicationStyle = z.infer<typeof CommunicationStyle>;
export type KnowledgeCategory = z.infer<typeof KnowledgeCategory>;

// Auth
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;
export type TelegramLoginRequest = z.infer<typeof TelegramLoginRequestSchema>;
export type MiniAppLoginRequest = z.infer<typeof MiniAppLoginRequestSchema>;

// Plan
export type PlanLimits = z.infer<typeof PlanLimitsSchema>;
export type Subscription = z.infer<typeof SubscriptionSchema>;

// Analytics
export type AnalyticsSummary = z.infer<typeof AnalyticsSummarySchema>;
export type PlatformAnalytics = z.infer<typeof PlatformAnalyticsSchema>;
export type TokenUsage = z.infer<typeof TokenUsageSchema>;
export type KeyStat = z.infer<typeof KeyStatSchema>;
export type ModelUsage = z.infer<typeof ModelUsageSchema>;
export type ApiKeyDetail = z.infer<typeof ApiKeyDetailSchema>;
export type CreditUsage = z.infer<typeof CreditUsageSchema>;
export type CreditDay = z.infer<typeof CreditDaySchema>;
export type TopOwner = z.infer<typeof TopOwnerSchema>;

// Groups
export type GroupSummary = z.infer<typeof GroupSummarySchema>;
export type GroupDetail = z.infer<typeof GroupDetailSchema>;
export type GroupTelegramAdmin = z.infer<typeof GroupTelegramAdminSchema>;
export type GroupConfig = z.infer<typeof GroupConfigSchema>;
export type UpdateGroupConfig = z.infer<typeof UpdateGroupConfigSchema>;
export type UpdateGroupStatus = z.infer<typeof UpdateGroupStatusSchema>;
export type DirectiveSummary = z.infer<typeof DirectiveSummarySchema>;
export type MemberProfile = z.infer<typeof MemberProfileSchema>;
export type GroupVerifyResponse = z.infer<typeof GroupVerifyResponseSchema>;
export type GroupToolSettings = z.infer<typeof GroupToolSettingsSchema>;

// Insights
export type InsightsSummary = z.infer<typeof InsightsSummarySchema>;
export type UnansweredMessage = z.infer<typeof UnansweredMessageSchema>;
export type TopQuestion = z.infer<typeof TopQuestionSchema>;
export type HandoffMessage = z.infer<typeof HandoffMessageSchema>;
export type SentimentDay = z.infer<typeof SentimentDaySchema>;

// Media
export type MediaItem = z.infer<typeof MediaItemSchema>;
export type CreateMedia = z.infer<typeof CreateMediaSchema>;
export type UpdateMedia = z.infer<typeof UpdateMediaSchema>;
export type MediaPage = z.infer<typeof MediaPageSchema>;

// Bots
export type RegisteredBot = z.infer<typeof RegisteredBotSchema>;
export type RegisteredBotDetail = z.infer<typeof RegisteredBotDetailSchema>;
export type ManagedCreationLinkResponse = z.infer<typeof ManagedCreationLinkResponseSchema>;
export type PendingPollResponse = z.infer<typeof PendingPollResponseSchema>;
export type OptimizePersonaDescription = z.infer<typeof OptimizePersonaDescriptionSchema>;
export type OptimizePersonaDescriptionResponse = z.infer<typeof OptimizePersonaDescriptionResponseSchema>;
export type GeneratePersona = z.infer<typeof GeneratePersonaSchema>;
export type RegisterBot = z.infer<typeof RegisterBotSchema>;
export type UpdateBot = z.infer<typeof UpdateBotSchema>;
export type SetupInstructions = z.infer<typeof SetupInstructionsSchema>;
export type VerifyBotResponse = z.infer<typeof VerifyBotResponseSchema>;
export type CommunicationStyleOption = z.infer<typeof CommunicationStyleOptionSchema>;
export type KnowledgeItem = z.infer<typeof KnowledgeItemSchema>;
export type KnowledgeSummary = z.infer<typeof KnowledgeSummarySchema>;
export type UpsertKnowledge = z.infer<typeof UpsertKnowledgeSchema>;
export type KnowledgeSourceType = z.infer<typeof KnowledgeSource>;
export type ImportJob = z.infer<typeof ImportJobSchema>;
export type ImportJobError = z.infer<typeof ImportJobErrorSchema>;
export type BotConfig = z.infer<typeof BotConfigSchema>;

// Users
export type AdminUser = z.infer<typeof AdminUserSchema>;
export type AccountProfile = z.infer<typeof AccountProfileSchema>;
export type UpdateProfile = z.infer<typeof UpdateProfileSchema>;
export type SetPassword = z.infer<typeof SetPasswordSchema>;
export type CreateAdminUser = z.infer<typeof CreateAdminUserSchema>;
export type UpdateAdminUser = z.infer<typeof UpdateAdminUserSchema>;
export type ChangePassword = z.infer<typeof ChangePasswordSchema>;

// Pagination
export interface PageDto<T> {
    content: T[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

// Errors
export type ApiError = z.infer<typeof ApiErrorSchema>;

// JWT payload shape (decoded from token)
export interface JwtPayload {
    sub: string;
    role: AdminRole;
    oid: number | null;
    iat: number;
    exp: number;
}

// Auth user stored in context
export interface AuthUser {
    username: string;
    role: AdminRole;
    ownerId: number | null;
    token: string;
    plan: Plan;
    locale: Locale;
    telegramName: string | null;
}