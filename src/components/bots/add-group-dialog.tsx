import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogBody,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBotSetupInstructions } from "@/hooks";
import {useTranslation} from "react-i18next";

interface AddGroupDialogProps {
    open: boolean;
    onClose: () => void;
    botId: number;
    botUsername?: string;
}

export function AddGroupDialog({
                                   open,
                                   onClose,
                                   botId,
                                   botUsername,
                               }: AddGroupDialogProps) {
    const { t } = useTranslation();
    const { data, isLoading } = useBotSetupInstructions(botId, open);

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("add_group.title")}</DialogTitle>
                <DialogDescription>
                    Follow these steps to add{" "}
                    {botUsername ? `@${botUsername}` : "this bot"} to your Telegram group
                </DialogDescription>
            </DialogHeader>
            <DialogBody>
                {isLoading ? (
                    <div className="space-y-3">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                        <Skeleton className="h-4 w-4/6" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                    </div>
                ) : data ? (
                    <ol className="space-y-3">
                        {data.steps.map((step, i) => (
                            <li key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-500/20 text-primary-600 dark:text-primary-400 text-xs font-semibold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                                <span className="text-sm text-text-secondary leading-relaxed">
                  {step}
                </span>
                            </li>
                        ))}
                    </ol>
                ) : null}
                <p className="text-xs text-text-tertiary mt-4 pt-4 border-t border-border-subtle">
                    Once added, the bot will be assigned to the group automatically. Use
                    the Re-check button to confirm everything is working.
                </p>
            </DialogBody>
            <DialogFooter>
                <Button onClick={onClose}>{t("add_group.done")}</Button>
            </DialogFooter>
        </Dialog>
    );
}