import {
    Dialog,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogBody,
    DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";

interface AddGroupDialogProps {
    open: boolean;
    onClose: () => void;
    botId: number;
    botUsername?: string;
}

export function AddGroupDialog({
                                   open,
                                   onClose,
                                   botId: _botId,
                                   botUsername,
                               }: AddGroupDialogProps) {
    const { t } = useTranslation();

    const steps = (t("add_group.steps", {
        returnObjects: true,
        username: botUsername ?? "bot",
    }) as string[]);

    const description = botUsername
        ? t("add_group.desc", { username: botUsername })
        : t("add_group.descGeneric");

    return (
        <Dialog open={open} onClose={onClose}>
            <DialogHeader onClose={onClose}>
                <DialogTitle>{t("add_group.title")}</DialogTitle>
                <DialogDescription>{description}</DialogDescription>
            </DialogHeader>
            <DialogBody>
                <ol className="space-y-3">
                    {steps.map((step, i) => (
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
                <p className="text-xs text-text-tertiary mt-4 pt-4 border-t border-border-subtle">
                    {t("add_group.note")}
                </p>
            </DialogBody>
            <DialogFooter>
                <Button onClick={onClose}>{t("add_group.done")}</Button>
            </DialogFooter>
        </Dialog>
    );
}