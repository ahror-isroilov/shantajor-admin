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

interface GroupConfigFormProps {
    config: GroupConfig | undefined;
    isLoading: boolean;
    onSubmit: (data: UpdateGroupConfig) => void;
    saving?: boolean;
}

const moodOptions = [
    {value: "neutral", label: "Neutral 😐"},
    {value: "amused", label: "Amused 😄"},
    {value: "engaged", label: "Engaged 🔥"},
    {value: "bored", label: "Bored 🥱"},
    {value: "annoyed", label: "Annoyed 😤"},
    {value: "tired", label: "Tired 😴"},
];

export function GroupConfigForm({
                                    config,
                                    isLoading,
                                    onSubmit,
                                    saving,
                                }: GroupConfigFormProps) {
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
                <CardTitle>Configuration</CardTitle>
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
                    label="Base Mood"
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
                            label="Response Rate"
                            value={value ?? config?.responseRate ?? 50}
                            onChange={onChange}
                            min={0}
                            max={100}
                            step={5}
                        />
                    )}
                />

                <Textarea
                    label="Custom Prompt (optional)"
                    placeholder="Always speak formally in this group..."
                    hint="Leave blank for default behavior. Set empty to clear."
                    {...register("customPrompt")}
                />
            </form>
        </Card>
    );
}