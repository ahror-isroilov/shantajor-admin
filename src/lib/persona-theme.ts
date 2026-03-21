import type { PersonaTemplate } from "./types";

export interface PersonaTheme {
    // Page background
    pageBg: string;
    // Section card background + border
    cardBg: string;
    cardBorder: string;
    // Section header text
    sectionTitle: string;
    // Primary accent colour classes
    accent: string;
    accentBg: string;
    accentText: string;
    accentBorder: string;
    // Input background (inside cards)
    inputBg: string;
    // Badge background for this persona
    badgeBg: string;
    badgeText: string;
    // Tab active indicator
    tabActive: string;
    tabActiveText: string;
    // Save button
    saveBtnBg: string;
    saveBtnText: string;
    // Knowledge category pill
    catPillBg: string;
    catPillText: string;
    // Header gradient strip at top of detail page
    headerGradient: string;
    headerText: string;
    // Mode: light or dark (controls text defaults)
    mode: "light" | "dark";
}

const themes: Record<PersonaTemplate, PersonaTheme> = {
    SHANTAJOR: {
        // Warm orange — original brand feel
        pageBg: "bg-[#FFF7F0]",
        cardBg: "bg-white/70 backdrop-blur-xl",
        cardBorder: "border border-orange-100/80",
        sectionTitle: "text-stone-900",
        accent: "orange",
        accentBg: "bg-orange-500",
        accentText: "text-orange-600",
        accentBorder: "border-orange-300",
        inputBg: "bg-white/60",
        badgeBg: "bg-orange-100",
        badgeText: "text-orange-700",
        tabActive: "bg-orange-500",
        tabActiveText: "text-white",
        saveBtnBg: "bg-orange-500 hover:bg-orange-600",
        saveBtnText: "text-white",
        catPillBg: "bg-orange-50",
        catPillText: "text-orange-700",
        headerGradient: "bg-gradient-to-br from-orange-400 via-amber-400 to-yellow-300",
        headerText: "text-white",
        mode: "light",
    },

    BUSINESS_ASSISTANT: {
        // Deep navy/indigo — professional, trustworthy
        pageBg: "bg-slate-50",
        cardBg: "bg-white",
        cardBorder: "border border-slate-200",
        sectionTitle: "text-slate-900",
        accent: "indigo",
        accentBg: "bg-indigo-600",
        accentText: "text-indigo-600",
        accentBorder: "border-indigo-300",
        inputBg: "bg-slate-50",
        badgeBg: "bg-indigo-50",
        badgeText: "text-indigo-700",
        tabActive: "bg-indigo-600",
        tabActiveText: "text-white",
        saveBtnBg: "bg-indigo-600 hover:bg-indigo-700",
        saveBtnText: "text-white",
        catPillBg: "bg-indigo-50",
        catPillText: "text-indigo-700",
        headerGradient: "bg-gradient-to-br from-indigo-600 via-blue-600 to-violet-600",
        headerText: "text-white",
        mode: "light",
    },

    COMMUNITY_MANAGER: {
        // Emerald green — energetic, welcoming
        pageBg: "bg-emerald-50/40",
        cardBg: "bg-white/80 backdrop-blur-md",
        cardBorder: "border border-emerald-100",
        sectionTitle: "text-emerald-950",
        accent: "emerald",
        accentBg: "bg-emerald-500",
        accentText: "text-emerald-600",
        accentBorder: "border-emerald-300",
        inputBg: "bg-white/70",
        badgeBg: "bg-emerald-100",
        badgeText: "text-emerald-700",
        tabActive: "bg-emerald-500",
        tabActiveText: "text-white",
        saveBtnBg: "bg-emerald-500 hover:bg-emerald-600",
        saveBtnText: "text-white",
        catPillBg: "bg-emerald-50",
        catPillText: "text-emerald-700",
        headerGradient: "bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500",
        headerText: "text-white",
        mode: "light",
    },

    CUSTOM: {
        // Neutral slate — placeholder for enterprise
        pageBg: "bg-gray-50",
        cardBg: "bg-white",
        cardBorder: "border border-gray-200",
        sectionTitle: "text-gray-900",
        accent: "slate",
        accentBg: "bg-slate-600",
        accentText: "text-slate-600",
        accentBorder: "border-slate-300",
        inputBg: "bg-gray-50",
        badgeBg: "bg-gray-100",
        badgeText: "text-gray-600",
        tabActive: "bg-slate-600",
        tabActiveText: "text-white",
        saveBtnBg: "bg-slate-600 hover:bg-slate-700",
        saveBtnText: "text-white",
        catPillBg: "bg-slate-50",
        catPillText: "text-slate-600",
        headerGradient: "bg-gradient-to-br from-slate-500 to-slate-700",
        headerText: "text-white",
        mode: "light",
    },
};

export function getPersonaTheme(persona: PersonaTemplate): PersonaTheme {
    return themes[persona] ?? themes.SHANTAJOR;
}