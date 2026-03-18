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
import { Button } from "@/components/ui/button";
import { AddGroupSchema } from "@/lib/schemas";
import type { AddGroup } from "@/lib/types";

interface AddGroupDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AddGroup) => void;
  loading?: boolean;
  botUsername?: string;
}

export function AddGroupDialog({
  open,
  onClose,
  onSubmit,
  loading,
  botUsername,
}: AddGroupDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddGroup>({
    resolver: zodResolver(AddGroupSchema),
  });

  useEffect(() => {
    if (open) reset({ groupId: undefined as unknown as number });
  }, [open, reset]);

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader onClose={onClose}>
        <DialogTitle>Add Group</DialogTitle>
        <DialogDescription>
          Assign a Telegram group to{" "}
          {botUsername ? `@${botUsername}` : "this bot"}
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogBody className="space-y-4">
          <Input
            label="Telegram Group ID"
            type="number"
            placeholder="-1001234567890"
            hint="Add the bot to the group first, then enter the group's chat ID here"
            error={errors.groupId?.message}
            {...register("groupId", { valueAsNumber: true })}
          />
        </DialogBody>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Add Group
          </Button>
        </DialogFooter>
      </form>
    </Dialog>
  );
}
