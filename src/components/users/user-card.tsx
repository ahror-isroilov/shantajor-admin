import { useTranslation } from "react-i18next";
import { formatRelativeTime } from "@/lib/format-date";
import { MoreVertical, Pencil, KeyRound, Trash2, Crown } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { AdminUser } from "@/lib/types";

interface UserCardProps {
    user: AdminUser;
    onEdit: (user: AdminUser) => void;
    onChangePassword: (user: AdminUser) => void;
    onDelete: (user: AdminUser) => void;
    onManageSubscription: (user: AdminUser) => void;
}

export function UserCard({
                             user,
                             onEdit,
                             onChangePassword,
                             onDelete,
                             onManageSubscription,
                         }: UserCardProps) {
    const { t, i18n } = useTranslation();
    const roleBadge =
        user.role === "SUPER_ADMIN"
            ? { variant: "primary" as const, label: "Super Admin" }
            : { variant: "info" as const, label: "Owner" };

    const statusBadge = user.active
        ? { variant: "success" as const, label: "Active" }
        : { variant: "neutral" as const, label: "Inactive" };

    return (
        <Card hoverable padding="none" className="relative overflow-visible">
            <div className="p-5">
                {/* Top row: avatar + name + actions */}
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 text-sm font-semibold uppercase shrink-0">
                        {user.username.charAt(0)}
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-text-primary truncate">
                            {user.username}
                        </div>
                        {user.ownerId && (
                            <div className="text-xs text-text-tertiary mt-0.5">
                                Owner ID: {user.ownerId}
                            </div>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="relative z-10 shrink-0">
                        <DropdownMenu
                            trigger={
                                <button className="p-1.5 rounded-lg hover:bg-black/5 text-text-tertiary hover:text-text-primary transition-colors focus-ring">
                                    <MoreVertical className="w-4 h-4" />
                                </button>
                            }
                        >
                            <DropdownMenuItem onClick={() => onEdit(user)}>
                                <Pencil className="w-4 h-4" /> Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onChangePassword(user)}>
                                <KeyRound className="w-4 h-4" /> Change password
                            </DropdownMenuItem>
                            {user.role === "OWNER" && (
                                <DropdownMenuItem onClick={() => onManageSubscription(user)}>
                                    <Crown className="w-4 h-4" /> Manage subscription
                                </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem destructive onClick={() => onDelete(user)}>
                                <Trash2 className="w-4 h-4" /> Deactivate
                            </DropdownMenuItem>
                        </DropdownMenu>
                    </div>
                </div>

                {/* Badges */}
                <div className="flex items-center gap-2 mt-3">
                    <Badge variant={roleBadge.variant}>{roleBadge.label}</Badge>
                    <Badge variant={statusBadge.variant} dot>
                        {statusBadge.label}
                    </Badge>
                </div>

                {/* Timestamp */}
                <div className="text-[11px] text-text-tertiary mt-3">
                    {t("users_page.createdAgo", { time: formatRelativeTime(user.createdAt, i18n.language) })}
                </div>
            </div>
        </Card>
    );
}