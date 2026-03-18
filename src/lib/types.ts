import { z } from "zod";
import {
  AdminRole,
  MoodValue,
  MediaTypeEnum,
  MediaGroupEnum,
  OnboardingStatus,
  LoginRequestSchema,
  LoginResponseSchema,
  AnalyticsSummarySchema,
  GroupSummarySchema,
  GroupDetailSchema,
  GroupConfigSchema,
  UpdateGroupConfigSchema,
  UpdateGroupStatusSchema,
  BotMoodSchema,
  DirectiveSummarySchema,
  MemberProfileSchema,
  MediaItemSchema,
  CreateMediaSchema,
  UpdateMediaSchema,
  MediaPageSchema,
  RegisteredBotSchema,
  RegisteredBotDetailSchema,
  RegisterBotSchema,
  UpdateBotSchema,
  BotGroupAssignmentSchema,
  AddGroupSchema,
  VerifyGroupResponseSchema,
  AdminUserSchema,
  CreateAdminUserSchema,
  UpdateAdminUserSchema,
  ChangePasswordSchema,
  ApiErrorSchema,
} from "./schemas";

// Enums
export type AdminRole = z.infer<typeof AdminRole>;
export type MoodValue = z.infer<typeof MoodValue>;
export type MediaType = z.infer<typeof MediaTypeEnum>;
export type MediaGroup = z.infer<typeof MediaGroupEnum>;
export type OnboardingStatus = z.infer<typeof OnboardingStatus>;

// Auth
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type LoginResponse = z.infer<typeof LoginResponseSchema>;

// Analytics
export type AnalyticsSummary = z.infer<typeof AnalyticsSummarySchema>;

// Groups
export type GroupSummary = z.infer<typeof GroupSummarySchema>;
export type GroupDetail = z.infer<typeof GroupDetailSchema>;
export type GroupConfig = z.infer<typeof GroupConfigSchema>;
export type UpdateGroupConfig = z.infer<typeof UpdateGroupConfigSchema>;
export type UpdateGroupStatus = z.infer<typeof UpdateGroupStatusSchema>;
export type BotMood = z.infer<typeof BotMoodSchema>;
export type DirectiveSummary = z.infer<typeof DirectiveSummarySchema>;
export type MemberProfile = z.infer<typeof MemberProfileSchema>;

// Media
export type MediaItem = z.infer<typeof MediaItemSchema>;
export type CreateMedia = z.infer<typeof CreateMediaSchema>;
export type UpdateMedia = z.infer<typeof UpdateMediaSchema>;
export type MediaPage = z.infer<typeof MediaPageSchema>;

// Bots
export type RegisteredBot = z.infer<typeof RegisteredBotSchema>;
export type RegisteredBotDetail = z.infer<typeof RegisteredBotDetailSchema>;
export type RegisterBot = z.infer<typeof RegisterBotSchema>;
export type UpdateBot = z.infer<typeof UpdateBotSchema>;
export type BotGroupAssignment = z.infer<typeof BotGroupAssignmentSchema>;
export type AddGroup = z.infer<typeof AddGroupSchema>;
export type VerifyGroupResponse = z.infer<typeof VerifyGroupResponseSchema>;

// Users
export type AdminUser = z.infer<typeof AdminUserSchema>;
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
}
