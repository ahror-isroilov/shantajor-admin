import { useRef, useEffect, useState, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { useHaptics } from "@/hooks/use-haptics";
import type { PersonaTemplate } from "@/lib/types";

export interface PersonaConfig {
    value: PersonaTemplate;
    locked?: boolean;
    label: string;
    tagline: string;
    description: string;
    badge: string;
    bg: string;
    border: string;
    selectedBorder: string;
    selectedRing: string;
    iconBg: string;
    iconColor: string;
    badgeBg: string;
    badgeText: string;
    accentDot: string;
    glowClass: string;
}

export const PERSONAS: PersonaConfig[] = [
    {
        value: "SHANTAJOR",
        label: "Shantajor",
        tagline: "The OG Street Voice",
        description:
            "Opinionated, sarcastic, with a Tashkent soul. Knows everyone's business, roasts with love, never boring.",
        badge: "Community",
        bg: "bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-orange-950/40 dark:via-amber-950/30 dark:to-yellow-950/20",
        border: "border-orange-100 dark:border-orange-800/30",
        selectedBorder: "border-orange-400 dark:border-orange-500",
        selectedRing: "ring-orange-300 dark:ring-orange-700",
        iconBg: "bg-gradient-to-br from-orange-400 to-amber-500",
        iconColor: "text-white",
        badgeBg: "bg-orange-100 dark:bg-orange-500/20",
        badgeText: "text-orange-700 dark:text-orange-400",
        accentDot: "bg-orange-400",
        glowClass: "shadow-orange-200 dark:shadow-orange-900/50",
    },
    {
        value: "BUSINESS_ASSISTANT",
        label: "Business Assistant",
        tagline: "Your 24/7 Sales Rep",
        description:
            "Answers questions, handles complaints, guides purchases. Friendly, fast, on-brand — never sleeps.",
        badge: "Commerce",
        bg: "bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-50 dark:from-blue-950/40 dark:via-indigo-950/30 dark:to-violet-950/20",
        border: "border-blue-100 dark:border-blue-800/30",
        selectedBorder: "border-blue-400 dark:border-blue-500",
        selectedRing: "ring-blue-300 dark:ring-blue-700",
        iconBg: "bg-gradient-to-br from-blue-500 to-indigo-600",
        iconColor: "text-white",
        badgeBg: "bg-blue-100 dark:bg-blue-500/20",
        badgeText: "text-blue-700 dark:text-blue-400",
        accentDot: "bg-blue-400",
        glowClass: "shadow-blue-200 dark:shadow-blue-900/50",
    },
    {
        value: "COMMUNITY_MANAGER",
        label: "Community Manager",
        tagline: "The Group Heartbeat",
        description:
            "Sparks conversations, celebrates milestones, keeps energy alive. Turns quiet groups into active communities.",
        badge: "Engagement",
        bg: "bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-emerald-950/40 dark:via-teal-950/30 dark:to-cyan-950/20",
        border: "border-emerald-100 dark:border-emerald-800/30",
        selectedBorder: "border-emerald-400 dark:border-emerald-500",
        selectedRing: "ring-emerald-300 dark:ring-emerald-700",
        iconBg: "bg-gradient-to-br from-emerald-400 to-teal-500",
        iconColor: "text-white",
        badgeBg: "bg-emerald-100 dark:bg-emerald-500/20",
        badgeText: "text-emerald-700 dark:text-emerald-400",
        accentDot: "bg-emerald-400",
        glowClass: "shadow-emerald-200 dark:shadow-emerald-900/50",
    },
    {
        value: "CUSTOM",
        locked: true,
        label: "Custom Persona",
        tagline: "Your Brand, Your Rules",
        description:
            "Write your own system prompt. Full control over tone, knowledge, and behavior. Enterprise tier.",
        badge: "Enterprise",
        bg: "bg-gradient-to-br from-slate-50 via-gray-50 to-zinc-50 dark:from-slate-900/40 dark:via-gray-900/30 dark:to-zinc-900/20",
        border: "border-slate-200 dark:border-slate-700/30",
        selectedBorder: "border-slate-300 dark:border-slate-500",
        selectedRing: "ring-slate-200 dark:ring-slate-700",
        iconBg: "bg-gradient-to-br from-slate-300 to-slate-400",
        iconColor: "text-white",
        badgeBg: "bg-slate-100 dark:bg-slate-500/20",
        badgeText: "text-slate-400 dark:text-slate-500",
        accentDot: "bg-slate-300",
        glowClass: "shadow-slate-100 dark:shadow-slate-900/50",
    },
];

function useTranslatedPersonas(): PersonaConfig[] {
    const { t } = useTranslation();
    return PERSONAS.map((p) => ({
        ...p,
        label: t(`persona.${p.value.toLowerCase()}_label`, { defaultValue: p.label }),
        tagline: t(`persona.${p.value.toLowerCase()}_tagline`, { defaultValue: p.tagline }),
        description: t(`persona.${p.value.toLowerCase()}_desc`, { defaultValue: p.description }),
        badge: t(`persona.${p.value.toLowerCase()}_badge`, { defaultValue: p.badge }),
    }));
}


// ── SVG icons ─────────────────────────────────────────────────────────────────

function ShantajorIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <circle cx="12" cy="12" r="10"/>
            <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
            <path d="M9 9h.01M15 9h.01"/>
            <path d="M9.5 6.5c.5-1 2-1.5 2.5-1M14.5 6.5c-.5-1-2-1.5-2.5-1"/>
        </svg>
    );
}

function BusinessIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <rect x="2" y="7" width="20" height="14" rx="2.5"/>
            <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
            <line x1="12" y1="12" x2="12" y2="16"/>
            <line x1="10" y1="14" x2="14" y2="14"/>
        </svg>
    );
}

function CommunityIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
        </svg>
    );
}

function CustomIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
    );
}

function LockIcon({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
            <rect x="3" y="11" width="18" height="11" rx="2"/>
            <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
    );
}

const ICON_MAP: Record<PersonaTemplate, React.FC<{ className?: string }>> = {
    SHANTAJOR: ShantajorIcon,
    BUSINESS_ASSISTANT: BusinessIcon,
    COMMUNITY_MANAGER: CommunityIcon,
    CUSTOM: CustomIcon,
};

// ── Decorative bg patterns ────────────────────────────────────────────────────

function ShantajorPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
            <circle cx="240" cy="30" r="90" fill="#F97316"/>
            <circle cx="20" cy="160" r="55" fill="#FB923C"/>
            <circle cx="140" cy="190" r="40" fill="#FDBA74"/>
        </svg>
    );
}

function BusinessPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
            <rect x="200" y="-20" width="100" height="100" rx="16" fill="#3B82F6" transform="rotate(20 250 30)"/>
            <rect x="10" y="120" width="70" height="70" rx="10" fill="#6366F1" transform="rotate(-12 45 155)"/>
            <rect x="190" y="130" width="60" height="60" rx="8" fill="#818CF8" transform="rotate(25 220 160)"/>
        </svg>
    );
}

function CommunityPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.08] pointer-events-none" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
            <polygon points="230,10 260,80 300,80 270,120 280,190 230,160 180,190 190,120 160,80 200,80" fill="#10B981"/>
            <circle cx="50" cy="150" r="35" fill="#34D399"/>
            <circle cx="100" cy="30" r="20" fill="#6EE7B7"/>
        </svg>
    );
}

function CustomPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.05] pointer-events-none" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice">
            {Array.from({ length: 8 }).map((_, i) => (
                <line key={i} x1={i * 45} y1="0" x2={i * 45 + 100} y2="200" stroke="#94A3B8" strokeWidth="1"/>
            ))}
        </svg>
    );
}

const PATTERN_MAP: Record<PersonaTemplate, React.FC> = {
    SHANTAJOR: ShantajorPattern,
    BUSINESS_ASSISTANT: BusinessPattern,
    COMMUNITY_MANAGER: CommunityPattern,
    CUSTOM: CustomPattern,
};

// ── Single card ───────────────────────────────────────────────────────────────

export function PersonaCard({
                                p,
                                isSelected,
                                onClick,
                            }: {
    p: PersonaConfig;
    isSelected: boolean;
    onClick: () => void;
}) {
    const Icon = ICON_MAP[p.value];
    const Pattern = PATTERN_MAP[p.value];

    return (
        <button
            type="button"
            disabled={p.locked}
            onClick={onClick}
            className={cn(
                "relative overflow-hidden text-left w-full transition-all duration-200",
                "rounded-3xl border-2 p-5",
                p.bg,
                p.locked
                    ? "opacity-55 cursor-not-allowed"
                    : "cursor-pointer focus:outline-none active:scale-[0.985]",
                isSelected && !p.locked
                    ? `${p.selectedBorder} shadow-xl ${p.glowClass} ring-4 ${p.selectedRing} ring-offset-1`
                    : `${p.border} hover:border-opacity-60`,
            )}
        >
            <Pattern />

            {/* Selected pulse dot */}
            {isSelected && !p.locked && (
                <span className={cn("absolute top-4 right-4 w-2.5 h-2.5 rounded-full", p.accentDot)}>
          <span className={cn("absolute inset-0 rounded-full animate-ping opacity-60", p.accentDot)} />
        </span>
            )}

            {/* Lock badge */}
            {p.locked && (
                <div className="absolute top-4 right-4 flex items-center gap-1 bg-white/80 dark:bg-black/50 rounded-full px-2 py-0.5 backdrop-blur-sm">
                    <LockIcon className="w-2.5 h-2.5 text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Soon</span>
                </div>
            )}

            <div className="relative z-10">
                <div className="flex items-start justify-between mb-4">
                    <div className={cn(
                        "w-12 h-12 rounded-2xl flex items-center justify-center shadow-md",
                        p.iconBg,
                    )}>
                        <Icon className={cn("w-6 h-6", p.iconColor)} />
                    </div>
                    <span className={cn(
                        "text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full",
                        p.badgeBg, p.badgeText,
                    )}>
            {p.badge}
          </span>
                </div>

                <div className="mb-2">
                    <div className="text-[15px] font-bold text-text-primary leading-snug">{p.label}</div>
                    <div className={cn(
                        "text-[12px] font-semibold mt-0.5",
                        p.locked ? "text-slate-400" : "text-text-secondary",
                    )}>
                        {p.tagline}
                    </div>
                </div>

                <p className="text-xs text-text-secondary leading-relaxed">{p.description}</p>
            </div>
        </button>
    );
}

// ── Mobile carousel ───────────────────────────────────────────────────────────

function MobileCarousel({
                            value,
                            onChange,
                        }: {
    value: PersonaTemplate;
    onChange: (v: PersonaTemplate) => void;
}) {
    const { selection, impact } = useHaptics();
    const scrollRef = useRef<HTMLDivElement>(null);
    const prevIndexRef = useRef(PERSONAS.findIndex((p) => p.value === value));
    const [activeIndex, setActiveIndex] = useState(prevIndexRef.current);

    // Snap to initial card on mount — runs once only
    useEffect(() => {
        const el = scrollRef.current;
        if (!el || !el.children.length) return;
        const idx = PERSONAS.findIndex((p) => p.value === value);
        const child = el.children[idx] as HTMLElement;
        el.scrollLeft = child.offsetLeft - el.clientWidth / 2 + child.offsetWidth / 2;
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const handleScroll = useCallback(() => {
        const el = scrollRef.current;
        if (!el) return;

        // Calculate index based on which card center is closest to container center
        const centerPosition = el.scrollLeft + el.clientWidth / 2;
        let closestIndex = 0;
        let minDistance = Infinity;

        Array.from(el.children).forEach((child, index) => {
            const childCenter = (child as HTMLElement).offsetLeft + (child as HTMLElement).offsetWidth / 2;
            const distance = Math.abs(childCenter - centerPosition);
            if (distance < minDistance) {
                minDistance = distance;
                closestIndex = index;
            }
        });

        if (closestIndex !== prevIndexRef.current) {
            prevIndexRef.current = closestIndex;
            setActiveIndex(closestIndex);
            const persona = PERSONAS[closestIndex];

            if (persona !== undefined && !persona.locked) {
                impact("medium");
                selection();
                onChange(persona.value);
            } else {
                impact("light");
            }
        }
    }, [onChange, selection, impact]);

    useEffect(() => {
        const el = scrollRef.current;
        if (!el) return;
        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, [handleScroll]);

    const scrollTo = (idx: number) => {
        const el = scrollRef.current;
        if (!el || !el.children[idx]) return;
        const child = el.children[idx] as HTMLElement;
        el.scrollTo({
            left: child.offsetLeft - el.clientWidth / 2 + child.offsetWidth / 2,
            behavior: "smooth"
        });
    };

    return (
        <div className="space-y-4">
            {/* py-4 prevents ring clipping; px-[10%] allows first/last cards to center properly */}
            <div
                ref={scrollRef}
                className="flex overflow-x-auto py-4 px-[10%] gap-4"
                style={{
                    scrollSnapType: "x mandatory",
                    WebkitOverflowScrolling: "touch",
                    scrollbarWidth: "none",
                    overscrollBehaviorX: "contain",
                } as React.CSSProperties}
            >
                {PERSONAS.map((p, i) => {
                    const isCentered = i === activeIndex;
                    return (
                        <div
                            key={p.value}
                            className={cn(
                                "w-[80%] shrink-0 transition-all duration-300 ease-out",
                                isCentered ? "opacity-100 scale-100" : "opacity-40 scale-95"
                            )}
                            style={{
                                scrollSnapAlign: "center",
                                scrollSnapStop: "always",
                            }}
                        >
                            <PersonaCard
                                p={p}
                                isSelected={value === p.value}
                                onClick={() => {
                                    if (!isCentered) {
                                        scrollTo(i);
                                    } else if (!p.locked) {
                                        impact("medium");
                                        selection();
                                        onChange(p.value);
                                    }
                                }}
                            />
                        </div>
                    );
                })}
            </div>

            {/* Dot indicators */}
            <div className="flex justify-center items-center gap-2">
                {PERSONAS.map((p, i) => (
                    <button
                        key={p.value}
                        type="button"
                        onClick={() => scrollTo(i)}
                        className={cn(
                            "rounded-full transition-all duration-300",
                            i === activeIndex
                                ? "w-6 h-2 bg-primary-400"
                                : "w-2 h-2 bg-black/15 hover:bg-black/30",
                        )}
                    />
                ))}
            </div>
        </div>
    );
}

// ── Desktop grid ──────────────────────────────────────────────────────────────

function DesktopGrid({
                         value,
                         onChange,
                     }: {
    value: PersonaTemplate;
    onChange: (v: PersonaTemplate) => void;
}) {
    const { selection } = useHaptics();

    return (
        <div className="grid grid-cols-2 gap-3">
            {PERSONAS.map((p) => (
                <PersonaCard
                    key={p.value}
                    p={p}
                    isSelected={value === p.value}
                    onClick={() => {
                        if (!p.locked) {
                            selection();
                            onChange(p.value);
                        }
                    }}
                />
            ))}
        </div>
    );
}

// ── Public: PersonaPicker ─────────────────────────────────────────────────────

interface PersonaPickerProps {
    value: PersonaTemplate;
    onChange: (value: PersonaTemplate) => void;
    error?: string;
}

export function PersonaPicker({ value, onChange, error }: PersonaPickerProps) {
    return (
        <div>
            <div className="sm:hidden">
                <MobileCarousel value={value} onChange={onChange} />
            </div>
            <div className="hidden sm:block">
                <DesktopGrid value={value} onChange={onChange} />
            </div>
            {error && <p className="text-xs text-danger mt-1.5 px-1">{error}</p>}
        </div>
    );
}

// ── Public: PersonaDisplay (read-only) ────────────────────────────────────────

export function PersonaDisplay({ persona }: { persona?: PersonaTemplate }) {
    const personas = useTranslatedPersonas();
    if (!persona) return null;

    const p = personas.find((x) => x.value === persona);
    if (!p) return null;

    const Icon = ICON_MAP[persona] ?? ICON_MAP["SHANTAJOR"];
    const Pattern = PATTERN_MAP[persona] ?? PATTERN_MAP["SHANTAJOR"];

    return (
        <div className={cn(
            "relative overflow-hidden rounded-3xl border-2 p-4",
            p.bg, p.selectedBorder,
            `shadow-lg ${p.glowClass}`,
        )}>
            <Pattern />
            <div className="relative z-10 flex items-center gap-4">
                <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm shrink-0", p.iconBg)}>
                    <Icon className={cn("w-6 h-6", p.iconColor)} />
                </div>
                <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-text-primary">{p.label}</span>
                        <span className={cn("text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full", p.badgeBg, p.badgeText)}>
              {p.badge}
            </span>
                    </div>
                    <div className="text-xs text-text-secondary mt-0.5">{p.tagline}</div>
                </div>
            </div>
        </div>
    );
}