interface FixStepsAccordionProps {
    steps: string[];
}

export function FixStepsAccordion({steps}: FixStepsAccordionProps) {
    if (steps.length === 0) return null;

    return (
        <ol className="space-y-2">
            {steps.map((step, i) => (
                <li key={i} className="flex gap-3 text-sm text-text-secondary">
          <span
              className="w-5 h-5 rounded-full bg-primary-50 dark:bg-primary-500/15 text-primary-600 dark:text-primary-400 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
            {i + 1}
          </span>
                    <span>{step}</span>
                </li>
            ))}
        </ol>
    );
}