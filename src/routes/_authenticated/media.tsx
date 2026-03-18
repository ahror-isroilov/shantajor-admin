import { useState } from "react";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { Plus, Image } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Pagination } from "@/components/ui/pagination";
import {
  MediaCard,
  MediaFiltersBar,
  CreateMediaDialog,
  EditMediaDialog,
  DeleteMediaDialog,
} from "@/components/media";
import {
  useMediaList,
  useCreateMedia,
  useUpdateMedia,
  useDeleteMedia,
  type MediaFilters,
} from "@/hooks";
import { useAuth } from "@/lib/auth";
import type { MediaItem, CreateMedia, UpdateMedia } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/media")({
  beforeLoad: ({ context }) => {
    if (context.auth.user?.role !== "SUPER_ADMIN") {
      throw redirect({ to: "/" });
    }
  },
  component: MediaPage,
});

type DialogState =
  | { type: "none" }
  | { type: "create" }
  | { type: "edit"; item: MediaItem }
  | { type: "delete"; item: MediaItem };

function MediaPage() {
  const { isSuper } = useAuth();
  const [filters, setFilters] = useState<MediaFilters>({
    page: 0,
    size: 20,
  });
  const [dialog, setDialog] = useState<DialogState>({ type: "none" });

  const { data, isLoading } = useMediaList(filters);
  const createMedia = useCreateMedia();
  const deleteMedia = useDeleteMedia();

  const activeItem =
    dialog.type === "edit" || dialog.type === "delete" ? dialog.item : null;

  const updateMedia = useUpdateMedia(activeItem?.id ?? 0);

  const closeDialog = () => setDialog({ type: "none" });

  const handleCreate = (formData: CreateMedia) => {
    createMedia.mutate(formData, { onSuccess: closeDialog });
  };

  const handleEdit = (formData: UpdateMedia) => {
    if (!activeItem) return;
    updateMedia.mutate(formData, { onSuccess: closeDialog });
  };

  const handleDelete = () => {
    if (!activeItem) return;
    deleteMedia.mutate(activeItem.id, { onSuccess: closeDialog });
  };

  const items = data?.content ?? [];
  const totalPages = data?.totalPages ?? 0;
  const totalElements = data?.totalElements ?? 0;

  return (
    <div className="animate-in">
      <PageHeader
        title="Media"
        description={
          totalElements > 0
            ? `${totalElements} item${totalElements !== 1 ? "s" : ""} total`
            : "Stickers, GIFs, and voice clips"
        }
        action={
          <Button size="sm" onClick={() => setDialog({ type: "create" })}>
            <Plus className="w-4 h-4" />
            Add Media
          </Button>
        }
      />

      <MediaFiltersBar filters={filters} onChange={setFilters} />

      {isLoading && (
        <div className="space-y-3">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      )}

      {!isLoading && items.length === 0 && (
        <EmptyState
          icon={<Image className="w-6 h-6" />}
          title="No media found"
          description={
            filters.type || filters.group || filters.active !== undefined
              ? "Try adjusting the filters"
              : "Add your first sticker, GIF, or voice clip"
          }
          action={
            !filters.type && !filters.group && filters.active === undefined
              ? {
                  label: "Add Media",
                  onClick: () => setDialog({ type: "create" }),
                }
              : undefined
          }
        />
      )}

      {!isLoading && items.length > 0 && (
        <>
          <div className="space-y-3">
            {items.map((item, i) => (
              <div
                key={item.id}
                className={`animate-in stagger-${Math.min(i + 1, 6)}`}
              >
                <MediaCard
                  item={item}
                  isSuper={isSuper}
                  onEdit={(m) => setDialog({ type: "edit", item: m })}
                  onDelete={(m) => setDialog({ type: "delete", item: m })}
                />
              </div>
            ))}
          </div>

          <Pagination
            page={filters.page ?? 0}
            totalPages={totalPages}
            onPageChange={(p) => setFilters((prev) => ({ ...prev, page: p }))}
          />
        </>
      )}

      <CreateMediaDialog
        open={dialog.type === "create"}
        onClose={closeDialog}
        onSubmit={handleCreate}
        loading={createMedia.isPending}
      />

      <EditMediaDialog
        open={dialog.type === "edit"}
        onClose={closeDialog}
        item={activeItem}
        onSubmit={handleEdit}
        loading={updateMedia.isPending}
      />

      <DeleteMediaDialog
        open={dialog.type === "delete"}
        onClose={closeDialog}
        item={activeItem}
        onConfirm={handleDelete}
        loading={deleteMedia.isPending}
      />
    </div>
  );
}
