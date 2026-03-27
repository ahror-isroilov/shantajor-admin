import {useEffect} from "react";
import {useForm, Controller} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {Save} from "lucide-react";
import {Card, CardTitle} from "@/components/ui/card";
import {Select} from "@/components/ui/select";
import {Textarea} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/skeleton";
import {Slider} from "@/components/ui/slider"; // <-- Import the new Slider
import {UpdateGroupConfigSchema} from "@/lib/schemas";
import type {GroupConfig, UpdateGroupConfig} from "@/lib/types";
import {useTranslation} from "react-i18next";

interface GroupConfigFormProps {
    config: GroupConfig | undefined;
    isLoading: boolean;
    onSubmit: (data: UpdateGroupConfig) => void;
    saving?: boolean;
}



export function GroupConfigForm({
                                    config,
                                    isLoading,
                                    onSubmit,
                                    saving,
                                }: GroupConfigFormProps) {
    const { t } = useTranslation();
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
        formState: {isDirty},
    } = useForm<UpdateGroupConfig>({
        resolver: zodResolver(UpdateGroupConfigSchema),
    });

    useEffect(() => {
        if (config) {
            reset({
                baseMood: config.baseMood,
                responseRate: config.responseRate,
                customPrompt: config.customPrompt ?? "",
            });
        }
    }, [config, reset]);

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
            <div className="flex items-center justify-between mb-4">
                <CardTitle>{t("groups_form.configTitle")}</CardTitle>
                {isDirty && (
                    <Button
                        size="sm"
                        onClick={handleSubmit(onSubmit)}
                        loading={saving}
                    >
                        <Save className="w-3.5 h-3.5"/>
                        Save
                    </Button>
                )}
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <Select
                    label={t("groups_form.baseMood")}
                    options={moodOptions}
                    {...register("baseMood")}
                />

                {/* The new mobile-first slider*/}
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