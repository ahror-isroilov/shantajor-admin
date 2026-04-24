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
        value: "ZYRAK",
        label: "Zyrak",
        tagline: "The OG Street Voice",
        description:
            "Opinionated, sarcastic, with a Tashkent soul. Knows everyone's business, roasts with love, never boring.",
        badge: "Community",
        // Dark: deep navy, not a washed-out tint
        bg: "bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-50 dark:from-[#0a1628] dark:via-[#0c1a32] dark:to-[#0d1b38]",
        border: "border-primary-200 dark:border-primary-700/60",
        selectedBorder: "border-primary-500 dark:border-primary-400",
        selectedRing: "ring-primary-300/50 dark:ring-primary-500/30",
        iconBg: "bg-gradient-to-br from-primary-500 to-blue-600",
        iconColor: "text-white",
        badgeBg: "bg-primary-100 dark:bg-primary-500/25",
        badgeText: "text-primary-700 dark:text-primary-300",
        accentDot: "bg-primary-500",
        glowClass: "shadow-primary-200/60 dark:shadow-primary-900/80",
    },
    {
        value: "BUSINESS_ASSISTANT",
        label: "Business Assistant",
        tagline: "Your 24/7 Sales Rep",
        description:
            "Answers questions, handles complaints, guides purchases. Friendly, fast, on-brand — never sleeps.",
        badge: "Commerce",
        bg: "bg-gradient-to-br from-blue-50 via-indigo-50 to-violet-50 dark:from-[#0d1224] dark:via-[#0f1330] dark:to-[#110f2e]",
        border: "border-blue-200 dark:border-blue-700/60",
        selectedBorder: "border-blue-500 dark:border-blue-400",
        selectedRing: "ring-blue-300/50 dark:ring-blue-500/30",
        iconBg: "bg-gradient-to-br from-blue-500 to-indigo-600",
        iconColor: "text-white",
        badgeBg: "bg-blue-100 dark:bg-blue-500/25",
        badgeText: "text-blue-700 dark:text-blue-300",
        accentDot: "bg-blue-500",
        glowClass: "shadow-blue-200/60 dark:shadow-blue-900/80",
    },
    {
        value: "COMMUNITY_MANAGER",
        label: "Community Manager",
        tagline: "The Group Heartbeat",
        description:
            "Sparks conversations, celebrates milestones, keeps energy alive. Turns quiet groups into active communities.",
        badge: "Engagement",
        bg: "bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 dark:from-[#061a12] dark:via-[#071a14] dark:to-[#071b18]",
        border: "border-emerald-200 dark:border-emerald-700/60",
        selectedBorder: "border-emerald-500 dark:border-emerald-400",
        selectedRing: "ring-emerald-300/50 dark:ring-emerald-500/30",
        iconBg: "bg-gradient-to-br from-emerald-400 to-teal-500",
        iconColor: "text-white",
        badgeBg: "bg-emerald-100 dark:bg-emerald-500/25",
        badgeText: "text-emerald-700 dark:text-emerald-300",
        accentDot: "bg-emerald-500",
        glowClass: "shadow-emerald-200/60 dark:shadow-emerald-900/80",
    },
    {
        value: "CUSTOM",
        locked: false,
        label: "Custom Persona",
        tagline: "Your Brand, Your Rules",
        description:
            "Write your own persona description and let AI generate full system instructions, icon, and accent color. Enterprise only.",
        badge: "Enterprise",
        bg: "bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 dark:from-[#130920] dark:via-[#150a24] dark:to-[#180828]",
        border: "border-violet-200 dark:border-violet-700/60",
        selectedBorder: "border-violet-500 dark:border-violet-400",
        selectedRing: "ring-violet-300/50 dark:ring-violet-500/30",
        iconBg: "bg-gradient-to-br from-violet-500 to-fuchsia-600",
        iconColor: "text-white",
        badgeBg: "bg-violet-100 dark:bg-violet-500/25",
        badgeText: "text-violet-700 dark:text-violet-300",
        accentDot: "bg-violet-500",
        glowClass: "shadow-violet-200/60 dark:shadow-violet-900/80",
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

function ZyrakIcon({ className }: { className?: string }) {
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

export const ICON_MAP: Record<PersonaTemplate, React.FC<{ className?: string }>> = {
    ZYRAK: ZyrakIcon,
    BUSINESS_ASSISTANT: BusinessIcon,
    COMMUNITY_MANAGER: CommunityIcon,
    CUSTOM: CustomIcon,
};

function ZyrakPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.12] dark:opacity-[0.18] pointer-events-none" viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice">
            <circle cx="240" cy="20" r="110" fill="#2563EB"/>
            <circle cx="10" cy="180" r="70" fill="#3B82F6"/>
            <circle cx="150" cy="220" r="50" fill="#60A5FA"/>
        </svg>
    );
}

function BusinessPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.10] dark:opacity-[0.16] pointer-events-none" viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice">
            <rect x="200" y="-20" width="120" height="120" rx="20" fill="#3B82F6" transform="rotate(20 260 40)"/>
            <rect x="5" y="140" width="80" height="80" rx="12" fill="#6366F1" transform="rotate(-12 45 180)"/>
            <rect x="185" y="155" width="70" height="70" rx="10" fill="#818CF8" transform="rotate(25 220 190)"/>
        </svg>
    );
}

function CommunityPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.12] dark:opacity-[0.18] pointer-events-none" viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice">
            <polygon points="230,0 265,80 310,80 275,130 290,210 230,175 170,210 185,130 150,80 195,80" fill="#10B981"/>
            <circle cx="40" cy="175" r="42" fill="#34D399"/>
            <circle cx="95" cy="25" r="25" fill="#6EE7B7"/>
        </svg>
    );
}

function CustomPattern() {
    return (
        <svg className="absolute inset-0 w-full h-full opacity-[0.12] dark:opacity-[0.18] pointer-events-none" viewBox="0 0 300 240" preserveAspectRatio="xMidYMid slice">
            <circle cx="260" cy="10" r="100" fill="#7C3AED"/>
            <circle cx="20" cy="195" r="65" fill="#A855F7"/>
            <circle cx="160" cy="210" r="45" fill="#D946EF"/>
        </svg>
    );
}

export const PATTERN_MAP: Record<PersonaTemplate, React.FC> = {
    ZYRAK: ZyrakPattern,
    BUSINESS_ASSISTANT: BusinessPattern,
    COMMUNITY_MANAGER: CommunityPattern,
    CUSTOM: CustomPattern,
};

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
                "relative overflow-hidden text-left w-full",
                "rounded-3xl border-2 p-6",
                "transition-all duration-200",
                p.bg,
                p.locked
                    ? "opacity-55 cursor-not-allowed"
                    : "cursor-pointer focus:outline-none active:scale-[0.985]",
                isSelected && !p.locked
                    ? `${p.selectedBorder} shadow-2xl ${p.glowClass} ring-4 ${p.selectedRing} ring-offset-1`
                    : `${p.border} hover:shadow-lg`,
            )}
        >
            <Pattern />

            {/* Selected pulse dot */}
            {isSelected && !p.locked && (
                <span className={cn("absolute top-5 right-5 w-3 h-3 rounded-full", p.accentDot)}>
                    <span className={cn("absolute inset-0 rounded-full animate-ping opacity-50", p.accentDot)} />
                </span>
            )}

            <div className="relative z-10">
                {/* Top row: icon + badge */}
                <div className="flex items-start justify-between mb-5">
                    <div className={cn(
                        "w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg shrink-0",
                        p.iconBg,
                    )}>
                        <Icon className={cn("w-7 h-7", p.iconColor)} />
                    </div>
                    <span className={cn(
                        "text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full mt-1",
                        p.badgeBg, p.badgeText,
                    )}>
                        {p.badge}
                    </span>
                </div>

                {/* Name + tagline */}
                <div className="mb-3">
                    <div className="text-base font-bold text-text-primary leading-tight">{p.label}</div>
                    <div className="text-[12px] font-semibold text-text-secondary mt-1">
                        {p.tagline}
                    </div>
                </div>

                {/* Description */}
                <p className="text-xs text-text-secondary leading-relaxed">{p.description}</p>
            </div>
        </button>
    );
}


function MobileCarousel({
                            value,
                            onChange,
                        }: {
    value: PersonaTemplate;
    onChange: (v: PersonaTemplate) => void;
}) {
    const { selection, impact } = useHaptics();
    const translatedPersonas = useTranslatedPersonas();
    const scrollRef = useRef<HTMLDivElement>(null);
    const prevIndexRef = useRef(PERSONAS.findIndex((p) => p.value === value));
    const [activeIndex, setActiveIndex] = useState(prevIndexRef.current);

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
            behavior: "smooth",
        });
    };

    return (
        <div className="space-y-4">
            <div
                ref={scrollRef}
                className="flex overflow-x-auto py-3 px-[8%] gap-3 scrollbar-none"
                style={{
                    scrollSnapType: "x mandatory",
                    WebkitOverflowScrolling: "touch",
                    overscrollBehaviorX: "contain",
                } as React.CSSProperties}
            >
                {translatedPersonas.map((p, i) => {
                    const isCentered = i === activeIndex;
                    return (
                        <div
                            key={p.value}
                            className={cn(
                                "w-[76vw] max-w-[300px] shrink-0 transition-all duration-300 ease-out",
                                isCentered ? "opacity-100 scale-100" : "opacity-35 scale-95",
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
                                ? "w-6 h-2 bg-primary-500"
                                : "w-2 h-2 bg-black/15 dark:bg-white/20 hover:bg-black/30 dark:hover:bg-white/35",
                        )}
                    />
                ))}
            </div>
        </div>
    );
}


function DesktopGrid({
                         value,
                         onChange,
                     }: {
    value: PersonaTemplate;
    onChange: (v: PersonaTemplate) => void;
}) {
    const { selection } = useHaptics();
    const translatedPersonas = useTranslatedPersonas();

    return (
        <div className="grid grid-cols-2 gap-4 items-start">
            {translatedPersonas.map((p) => (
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
            {error && <p className="text-xs text-danger mt-2 px-1">{error}</p>}
        </div>
    );
}


export function PersonaDisplay({
                                   persona,
                                   personaIcon,
                                   personaColor,
                                   personaDescription,
                               }: {
    persona?: PersonaTemplate;
    personaIcon?: string | null;
    personaColor?: string | null;
    personaDescription?: string | null;
}) {
    const personas = useTranslatedPersonas();
    if (!persona) return null;

    const p = personas.find((x) => x.value === persona);
    if (!p) return null;

    const isCustomWithVisual = persona === "CUSTOM" && personaIcon && personaColor;
    const Icon = ICON_MAP[persona] ?? ICON_MAP["ZYRAK"];
    const Pattern = PATTERN_MAP[persona] ?? PATTERN_MAP["ZYRAK"];

    return (
        <div
            className={cn(
                "relative overflow-hidden rounded-2xl border px-3.5 py-3",
                isCustomWithVisual ? "" : `${p.bg} ${p.selectedBorder}`,
            )}
            style={isCustomWithVisual ? {
                background: `linear-gradient(135deg, ${personaColor}12 0%, ${personaColor}06 100%)`,
                borderColor: `${personaColor}40`,
            } : undefined}
        >
            {!isCustomWithVisual && <Pattern />}
            <div className="relative z-10 flex items-center gap-3">
                <div
                    className={cn("w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-lg", !isCustomWithVisual && p.iconBg)}
                    style={isCustomWithVisual ? { backgroundColor: `${personaColor}25` } : undefined}
                >
                    {isCustomWithVisual
                        ? personaIcon
                        : <Icon className={cn("w-5 h-5", p.iconColor)} />
                    }
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-bold text-text-primary leading-tight">{p.label}</span>
                        <span
                            className={cn("text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full", !isCustomWithVisual && `${p.badgeBg} ${p.badgeText}`)}
                            style={isCustomWithVisual ? { backgroundColor: `${personaColor}20`, color: personaColor } : undefined}
                        >
                            {p.badge}
                        </span>
                    </div>
                    {!isCustomWithVisual && (
                        <div className="text-[11px] text-text-secondary mt-0.5 leading-tight">{p.tagline}</div>
                    )}
                    {isCustomWithVisual && personaDescription && (
                        <div className="text-[11px] text-text-tertiary mt-0.5 truncate">{personaDescription}</div>
                    )}
                </div>
            </div>
        </div>
    );
}