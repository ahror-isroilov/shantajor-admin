import { type SelectHTMLAttributes, forwardRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options: SelectOption[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
    (
        { className, label, error, hint, options, placeholder, id, ...props },
        ref,
    ) => {
      const selectId = id ?? label?.toLowerCase().replace(/\s+/g, "-");

      return (
          <div className="space-y-1.5 rounded-3xl">
            {label && (
                <label
                    htmlFor={selectId}
                    className="block text-sm font-small text-text-primary"
                >
                  {label}
                </label>
            )}
            <div className="relative">
              <select
                  ref={ref}
                  id={selectId}
                  className={cn(
                      "w-full appearance-none rounded-2xl border bg-white/50 dark:bg-white/5 text-text-primary pl-4 pr-10 py-2.5 text-sm transition-colors",
                      "focus-ring focus:border-primary-300",
                      error
                          ? "border-danger/50 focus:border-danger"
                          : "border-border-subtle",
                      className,
                  )}
                  {...props}
              >
                {placeholder && (
                    <option value="" disabled>
                      {placeholder}
                    </option>
                )}
                {options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary pointer-events-none" />
            </div>
            {error && <p className="text-xs text-danger">{error}</p>}
            {hint && !error && (
                <p className="text-xs text-text-tertiary">{hint}</p>
            )}
          </div>
      );
    },
);

Select.displayName = "Select";