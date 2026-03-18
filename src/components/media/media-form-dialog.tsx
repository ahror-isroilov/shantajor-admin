import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { CreateMediaSchema, UpdateMediaSchema } from "@/lib/schemas";
import type { MediaItem, CreateMedia, UpdateMedia } from "@/lib/types";

const typeOptions = [
  { value: "ST", label: "Sticker" },
  { value: "GIF", label: "GIF" },
  { value: "VOICE", label: "Voice" },
];

const groupOptions = [
  { value: "lmao", label: "lmao" },
  { value: "roast", label: "roast" },
  { value: "cringe", label: "cringe" },
  { value: "clown", label: "clown" },
  { value: "fire", label: "fire" },
  { value: "respect", label: "respect" },
  { value: "award", label: "award" },
  { value: "aura", label: "aura" },
  { value: "npc", label: "npc" },
  { value: "malades", label: "malades" },
  { value: "sad", label: "sad" },
  { value: "wtf", label: "wtf" },
  { value: "awkward", label: "awkward" },
  { value: "excited", label: "excited" },
  { value: "weird", label: "weird" },
  { value: "agree", label: "agree" },
  { value: "disgusted", label: "disgusted" },
  { value: "disappointed", label: "disappointed" },
  { value: "politician", label: "politician" },
];

// ── Create Media Dialog ─────────────────────────────────────────────────────

interface CreateMediaDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: CreateMedia) => void;
  loading?: boolean;
}

export function CreateMediaDialog({
  open,
  onClose,
  onSubmit,
  loading,
}: CreateMediaDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateMedia>({
    resolver: zodResolver(CreateMediaSchema),
    defaultValues: { type: "ST", group: "lmao" },
  });

  useEffect(() => {
    if (open) reset({ type: "ST", group: "lmao", fileId: "", description: "" });
  }, [open, reset]);

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader onClose={onClose}>
        <DialogTitle>Add Media Item</DialogTitle>
        <DialogDescription>
          Register a new sticker, GIF, or voice clip
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogBody className="space-y-4">
          <Select
            label="Type"
            options={typeOptions}
            error={errors.type?.message}
            {...register("type")}
          />
          <Select
            label="Group"
            options={groupOptions}
            error={errors.group?.message}
            {...register("group")}
          />
          <Input
            label="File ID"
            placeholder="CAACAgIAAxkBAAI..."
            hint="Send the sticker/GIF/voice to @RawDataBot to get the file ID"
            error={errors.fileId?.message}
            {...register("fileId")}
          />
          <Input
            label="Description (optional)"
            placeholder="Laughing sticker"
            error={errors.description?.message}
            {...register("description")}
          />
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

// ── Edit Media Dialog ───────────────────────────────────────────────────────

interface EditMediaDialogProps {
  open: boolean;
  onClose: () => void;
  item: MediaItem | null;
  onSubmit: (data: UpdateMedia) => void;
  loading?: boolean;
}

export function EditMediaDialog({
  open,
  onClose,
  item,
  onSubmit,
  loading,
}: EditMediaDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<UpdateMedia>({
    resolver: zodResolver(UpdateMediaSchema),
  });

  useEffect(() => {
    if (open && item) {
      reset({
        type: item.type,
        group: item.group,
        description: item.description ?? "",
      });
    }
  }, [open, item, reset]);

  if (!item) return null;

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader onClose={onClose}>
        <DialogTitle>Edit Media Item</DialogTitle>
        <DialogDescription>
          Update type, group, or description
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogBody className="space-y-4">
          <div className="text-xs font-mono text-text-tertiary bg-black/[0.03] rounded-lg px-2.5 py-1.5 truncate">
            {item.fileId}
          </div>
          <Select
            label="Type"
            options={typeOptions}
            error={errors.type?.message}
            {...register("type")}
          />
          <Select
            label="Group"
            options={groupOptions}
            error={errors.group?.message}
            {...register("group")}
          />
          <Input
            label="Description"
            placeholder="Laughing sticker"
            error={errors.description?.message}
            {...register("description")}
          />
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Save
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}

// ── Delete Confirmation Dialog ──────────────────────────────────────────────

interface DeleteMediaDialogProps {
  open: boolean;
  onClose: () => void;
  item: MediaItem | null;
  onConfirm: () => void;
  loading?: boolean;
}

export function DeleteMediaDialog({
  open,
  onClose,
  item,
  onConfirm,
  loading,
}: DeleteMediaDialogProps) {
  if (!item) return null;

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader onClose={onClose}>
        <DialogTitle>Deactivate Media Item</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <p className="text-sm text-text-secondary">
          Are you sure you want to deactivate this{" "}
          <span className="font-semibold text-text-primary">
            {item.type === "ST" ? "sticker" : item.type === "GIF" ? "GIF" : "voice clip"}
          </span>{" "}
          from the{" "}
          <span className="font-semibold text-text-primary">{item.group}</span>{" "}
          group? It will no longer be sent in chats.
        </p>
        <div className="text-xs font-mono text-text-tertiary bg-black/[0.03] rounded-lg px-2.5 py-1.5 mt-3 truncate">
          {item.fileId}
        </div>
      </DialogBody>
      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" onClick={onConfirm} loading={loading}>
          Deactivate
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
