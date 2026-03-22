import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface FixStepsAccordionProps {
    stepsA: string[];
    stepsB: string[];
}

export function FixStepsAccordion({ stepsA, stepsB }: FixStepsAccordionProps) {
    const [openSection, setOpenSection] = useState<"a" | "b" | null>("a");

    if (stepsA.length === 0 && stepsB.length === 0) return null;

    return (
        <div className="mt-3 space-y-2">
            {stepsA.length > 0 && (
                <AccordionSection
                    title="Make bot an administrator"
                    recommended
                    open={openSection === "a"}
                    onToggle={() =>
                        setOpenSection((prev) => (prev === "a" ? null : "a"))
                    }
                    steps={stepsA}
                />
            )}
            {stepsB.length > 0 && (
                <AccordionSection
                    title="Disable privacy mode"
                    open={openSection === "b"}
                    onToggle={() =>
                        setOpenSection((prev) => (prev === "b" ? null : "b"))
                    }
                    steps={stepsB}
                />
            )}
        </div>
    );
}

function AccordionSection({
                              title,
                              recommended,
                              open,
                              onToggle,
                              steps,
                          }: {
    title: string;
    recommended?: boolean;
    open: boolean;
    onToggle: () => void;
    steps: string[];
}) {
    return (
        <div className="rounded-xl border border-border-subtle overflow-hidden">
            <button
                onClick={onToggle}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-black/[0.02] transition-colors"
            >
                <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-text-primary">
            {title}
          </span>
                    {recommended && (
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-primary-500 dark:text-primary-400 bg-primary-50 dark:bg-primary-500/15 px-1.5 py-0.5 rounded-full">
              Recommended
            </span>
                    )}
                </div>
                <ChevronDown
                    className={cn(
                        "w-4 h-4 text-text-tertiary transition-transform duration-200",
                        open && "rotate-180",
                    )}
                />
            </button>
            {open && (
                <div className="px-4 pb-4 animate-in">
                    <ol className="space-y-2">
                        {steps.map((step, i) => (
                            <li key={i} className="flex gap-3 text-sm text-text-secondary">
                <span className="w-5 h-5 rounded-full bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  {i + 1}
                </span>
                                <span>{step}</span>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </div>
    );
}