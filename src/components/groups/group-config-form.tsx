import {useEffect, useRef} from "react";
import {useForm, Controller} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Card} from "@/components/ui/card";
import {Select} from "@/components/ui/select";
import {Textarea} from "@/components/ui/input";
import {Skeleton} from "@/components/ui/skeleton";
import {Slider} from "@/components/ui/slider";
import {UpdateGroupConfigSchema} from "@/lib/schemas";
import type {GroupConfig, UpdateGroupConfig} from "@/lib/types";
import {useTranslation} from "react-i18next";
import {useHaptics} from "@/hooks/use-haptics";

interface GroupConfigFormProps {
    config: GroupConfig | undefined;
    isLoading: boolean;
    onSubmit: (data: UpdateGroupConfig) => void;
    saving?: boolean;
}

const AUTOSAVE_DELAY = 700;

export function GroupConfigForm({
                                    config,
                                    isLoading,
                                    onSubmit,
                                }: GroupConfigFormProps) {
    const { t } = useTranslation();
    const { selection } = useHaptics();

    const moodOptions = [
        {value: "neutral", label: t("groups_form.moods.neutral")},
        {value: "amused", label: t("groups_form.moods.amused")},
        {value: "engaged", label: t("groups_form.moods.engaged")},
        {value: "bored", label: t("groups_form.moods.bored")},
        {value: "annoyed", label: t("groups_form.moods.annoyed")},
        {value: "tired", label: t("groups_form.moods.tired")},
    ];

    const {
        register,
        handleSubmit,
        reset,
        control,
        watch,
    } = useForm<UpdateGroupConfig>({
        resolver: zodResolver(UpdateGroupConfigSchema),
    });

    // Keep latest onSubmit without re-subscribing the watcher each render.
    const onSubmitRef = useRef(onSubmit);
    onSubmitRef.current = onSubmit;

    // Snapshot of the last-persisted values, so the auto-saver only fires on a
    // genuine user change (not on the reset that follows a successful save).
    const lastSaved = useRef<string>("");
    const ready = useRef(false);

    const snapshot = (v: Partial<UpdateGroupConfig>) =>
        JSON.stringify({
            baseMood: v.baseMood,
            responseRate: v.responseRate,
            customPrompt: v.customPrompt ?? "",
        });

    useEffect(() => {
        if (config) {
            const vals = {
                baseMood: config.baseMood,
                responseRate: config.responseRate,
                customPrompt: config.customPrompt ?? "",
            };
            reset(vals);
            lastSaved.current = snapshot(vals);
            ready.current = true;
        }
    }, [config, reset]);

    // Auto-save every change with a short debounce + haptic. The mutation's own
    // success toast is the "saved" feedback (§10.4 — every change gets feedback).
    useEffect(() => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        const sub = watch((values) => {
            if (!ready.current) return;
            if (snapshot(values) === lastSaved.current) return;
            clearTimeout(timer);
            timer = setTimeout(() => {
                handleSubmit((data) => {
                    if (snapshot(data) === lastSaved.current) return;
                    lastSaved.current = snapshot(data);
                    selection();
                    onSubmitRef.current(data);
                })();
            }, AUTOSAVE_DELAY);
        });
        return () => {
            clearTimeout(timer);
            sub.unsubscribe();
        };
    }, [watch, handleSubmit, selection]);

    if (isLoading) {
        return (
            <Card>
                <div className="space-y-4">
                    <Skeleton className="h-5 w-24"/>
                    <Skeleton className="h-10 w-full"/>
                    <Skeleton className="h-10 w-full"/>
                    <Skeleton className="h-20 w-full"/>
                </div>
            </Card>
        );
    }

    return (
        <Card>
            <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                <Select
                    label={t("groups_form.baseMood")}
                    options={moodOptions}
                    {...register("baseMood")}
                />

                <Controller
                    control={control}
                    name="responseRate"
                    render={({field: {value, onChange, ref}}) => (
                        <Slider
                            ref={ref}
                            label={t("groups_form.responseRate")}
                            value={value ?? config?.responseRate ?? 50}
                            onChange={onChange}
                            min={0}
                            max={100}
                            step={5}
                        />
                    )}
                />

                <Textarea
                    label={t("groups_form.customPrompt")}
                    placeholder={t("groups_form.customPromptPlaceholder")}
                    hint={t("groups_form.customPromptHint")}
                    {...register("customPrompt")}
                />
            </form>
        </Card>
    );
}
