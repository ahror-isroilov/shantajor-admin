import { useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { UpdateGroupConfigSchema } from "@/lib/schemas";
import type { GroupConfig, UpdateGroupConfig } from "@/lib/types";
import { cn } from "@/lib/utils";

interface GroupConfigFormProps {
  config: GroupConfig | undefined;
  isLoading: boolean;
  onSubmit: (data: UpdateGroupConfig) => void;
  saving?: boolean;
}

const moodOptions = [
  { value: "neutral", label: "Neutral 😐" },
  { value: "amused", label: "Amused 😄" },
  { value: "engaged", label: "Engaged 🔥" },
  { value: "bored", label: "Bored 🥱" },
  { value: "annoyed", label: "Annoyed 😤" },
  { value: "tired", label: "Tired 😴" },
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
    watch,
    formState: { isDirty },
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

  const responseRate = watch("responseRate");

  if (isLoading) {
    return (
      <Card>
        <div className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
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
            <Save className="w-3.5 h-3.5" />
            Save
          </Button>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Select
          label="Base Mood"
          options={moodOptions}
          {...register("baseMood")}
        />

        <Controller
          control={control}
          name="responseRate"
          render={({ field }) => (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-text-primary">
                  Response Rate
                </label>
                <span className="text-sm font-semibold text-primary-600">
                  {responseRate ?? config?.responseRate ?? 50}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={field.value ?? 50}
                onChange={(e) => field.onChange(Number(e.target.value))}
                className={cn(
                  "w-full h-1.5 rounded-full appearance-none cursor-pointer",
                  "bg-black/[0.06]",
                  "[&::-webkit-slider-thumb]:appearance-none",
                  "[&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4",
                  "[&::-webkit-slider-thumb]:rounded-full",
                  "[&::-webkit-slider-thumb]:bg-primary-500",
                  "[&::-webkit-slider-thumb]:shadow-sm",
                  "[&::-webkit-slider-thumb]:cursor-pointer",
                )}
              />
              <div className="flex justify-between text-[10px] text-text-tertiary">
                <span>Quiet</span>
                <span>Balanced</span>
                <span>Chatty</span>
              </div>
            </div>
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
