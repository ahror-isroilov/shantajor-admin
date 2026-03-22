import {ChevronLeft, ChevronRight} from "lucide-react";
import {cn} from "@/lib/utils";
import {useHaptics} from "@/hooks/use-haptics";

interface ListControlsProps {
    page: number;
    size: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    onSizeChange: (size: number) => void;
    className?: string;
}

const sizes = [10, 20, 50, 100];

export function ListControls({
                                 page,
                                 size,
                                 totalPages,
                                 onPageChange,
                                 onSizeChange,
                                 className,
                             }: ListControlsProps) {
    const {selection, impact} = useHaptics();

    const handlePageClick = (p: number) => {
        if (p < 0 || p >= totalPages) return;
        selection();
        onPageChange(p);
    };

    const handleSizeChange = (newSize: number) => {
        impact("light");
        onSizeChange(newSize);
    };

    return (
        <div className={cn("flex items-center gap-1.5 sm:gap-2", className)}>

            {/* Pagination - Native Mobile Style (Arrows + Counter) */}
            <div className="flex items-center p-1 rounded-2xl">
                <button
                    onClick={() => handlePageClick(page - 1)}
                    disabled={page === 0}
                    className="p-2 rounded-xl text-text-secondary hover:bg-white dark:hover:bg-white/10 active:bg-white dark:active:bg-white/10 disabled:opacity-20 disabled:pointer-events-none transition-all active:scale-90"
                >
                    <ChevronLeft className="w-4 h-4"/>
                </button>

                {/* Mobile Counter: Replaces long list of numbers to prevent overflow */}
                <div className="flex items-center px-2 min-w-[3.5rem] justify-center select-none">
                    <span className="text-xs font-bold text-text-primary">{page + 1}</span>
                    <span className="text-[10px] text-text-tertiary mx-1 font-medium">/</span>
                    <span className="text-xs font-medium text-text-tertiary">{totalPages || 1}</span>
                </div>

                <button
                    onClick={() => handlePageClick(page + 1)}
                    disabled={page >= totalPages - 1}
                    className="p-2 rounded-xl text-text-secondary hover:bg-white dark:hover:bg-white/10 active:bg-white dark:active:bg-white/10 disabled:opacity-20 disabled:pointer-events-none transition-all active:scale-90"
                >
                    <ChevronRight className="w-4 h-4"/>
                </button>
            </div>

            {/* Page Size Selector - Slimmed for mobile */}
            <div className="flex items-center gap-1 p-1 rounded-2xl">
                <span
                    className="hidden xs:inline pl-2 text-[10px] font-bold uppercase tracking-tight text-text-tertiary">
                    Show
                </span>
                <select
                    value={size}
                    onChange={(e) => handleSizeChange(Number(e.target.value))}
                    className="appearance-none rounded-xl bg-white dark:bg-white/8 px-2.5 py-1.5 text-xs font-semibold text-text-primary shadow-sm focus:outline-none cursor-pointer border-none"
                >
                    {sizes.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
            </div>

        </div>
    );
}