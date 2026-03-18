import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RegisterBotSchema } from "@/lib/schemas";
import type { RegisterBot } from "@/lib/types";
import { ApiRequestError } from "@/lib/api-client";

interface RegisterBotFormProps {
  onSubmit: (data: RegisterBot) => Promise<void>;
  loading?: boolean;
  error?: Error | null;
}

export function RegisterBotForm({
  onSubmit,
  loading,
  error,
}: RegisterBotFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterBot>({
    resolver: zodResolver(RegisterBotSchema),
  });

  const handleFormSubmit = async (data: RegisterBot) => {
    try {
      await onSubmit(data);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        if (err.fields) {
          Object.entries(err.fields).forEach(([field, msg]) => {
            setError(field as keyof RegisterBot, { message: msg });
          });
        } else if (err.status === 409) {
          setError("plainToken", { message: err.message });
        } else if (err.status === 400) {
          setError("plainToken", {
            message: err.message || "Invalid bot token",
          });
        }
      }
    }
  };

  return (
    <Card>
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-5">
        <Input
          label="Bot Token"
          type="password"
          placeholder="7890123456:AAF..."
          hint="Get this from @BotFather → /newbot or /mybots"
          error={errors.plainToken?.message}
          {...register("plainToken")}
        />

        <Textarea
          label="Personality (optional)"
          placeholder="You are a friendly assistant for Alomir Cafe. Speak warmly and helpfully..."
          hint="Leave blank to use the default Shantajor personality"
          error={errors.personality?.message}
          {...register("personality")}
        />

        {error && !(error instanceof ApiRequestError) && (
          <p className="text-sm text-danger">{error.message}</p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button type="submit" loading={loading}>
            Register Bot
          </Button>
        </div>
      </form>
    </Card>
  );
}
