import { MoreVertical, Pencil, Trash2, Copy } from "lucide-react";
import { toast } from "sonner";
import i18n from "@/lib/i18n";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import type { MediaItem } from "@/lib/types";

interface MediaCardProps {
    item: MediaItem;
    isSuper: boolean;
    onEdit: (item: MediaItem) => void;
    onDelete: (item: MediaItem) => void;
}

const typeLabel: Record<string, { label: string; variant: "primary" | "info" | "warning" }> = {
    ST: { label: "Sticker", variant: "primary" },
    GIF: { label: "GIF", variant: "info" },
    VOICE: { label: "Voice", variant: "warning" },
};

export function MediaCard({ item, isSuper, onEdit, onDelete }: MediaCardProps) {
    const tl = typeLabel[item.type] ?? { label: item.type, variant: "primary" as const };

    const copyFileId = () => {
        navigator.clipboard.writeText(item.fileId);
        toast.success(i18n.t("toast.fileIdCopied"));
    };

    return (
        <Card hoverable padding="none">
            <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={tl.variant}>{tl.label}</Badge>
                        <Badge variant="default">{item.group}</Badge>
                        {!item.active && (
                            <Badge variant="neutral" dot>Inactive</Badge>
                        )}
                    </div>

                    <DropdownMenu
                        trigger={
                            <button className="p-1.5 rounded-lg hover:bg-black/5 text-text-tertiary hover:text-text-primary transition-colors focus-ring shrink-0">
                                <MoreVertical className="w-4 h-4" />
                            </button>
                        }
                    >
                        <DropdownMenuItem onClick={copyFileId}>
                            <Copy className="w-4 h-4" /> Copy File ID
                        </DropdownMenuItem>
                        {isSuper && (
                            <>
                                <DropdownMenuItem onClick={() => onEdit(item)}>
                                    <Pencil className="w-4 h-4" /> Edit
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem destructive onClick={() => onDelete(item)}>
                                    <Trash2 className="w-4 h-4" /> Deactivate
                                </DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenu>
                </div>

                <div className="mt-3">
                    <div className="text-xs font-mono text-text-tertiary bg-black/[0.03] rounded-lg px-2.5 py-1.5 truncate">
                        {item.fileId}
                    </div>
                </div>

                {item.description && (
                    <p className="text-sm text-text-secondary mt-2 line-clamp-2">
                        {item.description}
                    </p>
                )}
            </div>
        </Card>
    );
}