import {forwardRef} from "react";
import { useTranslation } from "react-i18next";
import {cn} from "@/lib/utils";
import {useHaptics} from "@/hooks/use-haptics";

interface SliderProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'> {
    value: number;
    onChange: (value: number) => void;
    label?: string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
    ({value, onChange, min = 0, max = 100, step = 1, label, className, ...props}, ref) => {
        const { t } = useTranslation();
        const {selection} = useHaptics();

        const percentage = ((value - Number(min)) / (Number(max) - Number(min))) * 100;

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const val = Number(e.target.value);
            if (val !== value) {
                selection();
                onChange(val);
            }
        };

        return (
            <div className={cn("space-y-3", className)}>
                {/* Header */}
                <div className="flex items-center justify-between px-1">
                    {label && (
                        <label className="block text-sm font-medium text-text-primary">
                            {label}
                        </label>
                    )}
                    <span className="text-sm font-semibold text-primary-600">
            {value}%
            </span>
                </div>

                {/* Touch-friendly Slider Area */}
                <div className="relative flex items-center h-8 touch-none w-full group">

                    {/* Custom Track Background */}
                    <div
                        className="absolute inset-x-0 h-2 bg-black/[0.06] rounded-full overflow-hidden pointer-events-none">
                        {/* Active Track Fill */}
                        <div
                            className="absolute inset-y-0 left-0 bg-primary-500 rounded-full transition-all duration-75 ease-out"
                            style={{width: `${percentage}%`}}
                        />
                    </div>

                    {/* Invisible Native Input */}
                    <input
                        ref={ref}
                        type="range"
                        min={min}
                        max={max}
                        step={step}
                        value={value}
                        onChange={handleChange}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10 m-0 p-0"
                        {...props}
                    />

                    {/* Custom Visible Thumb */}
                    <div
                        className={cn(
                            "absolute w-6 h-6 bg-white dark:bg-[#2A2A30] rounded-full border border-black/5 dark:border-white/10 pointer-events-none z-0",
                            "shadow-[0_2px_8px_rgba(0,0,0,0.15)]",
                            "transition-all duration-75 ease-out group-active:scale-110 group-active:shadow-[0_4px_12px_rgba(249,115,22,0.2)]"
                        )}
                        style={{
                            left: `calc(${percentage}% - 12px)`,
                        }}
                    />
                </div>

                {/* Bottom Labels */}
                <div className="flex justify-between text-[11px] font-medium text-text-tertiary px-1">
                    <span>{t("configSlider.quiet")}</span>
                    <span>{t("configSlider.balanced")}</span>
                    <span>{t("configSlider.chatty")}</span>
                </div>
            </div>
        );
    }
);

Slider.displayName = "Slider";