import { formatDistanceToNow } from "date-fns";
import { ru as ruLocale } from "date-fns/locale/ru";

/**
 * Localized relative time (§10.9 — dates must be fully localized; no English
 * leaking into uz/ru mode). date-fns ships `ru` but NOT `uz`, so Uzbek is
 * formatted by hand here. Use this everywhere instead of calling
 * `formatDistanceToNow` per-component (which silently rendered English in uz —
 * and, in a couple of call sites, in ru too).
 *
 *   formatRelativeTime(group.lastActiveAt, i18n.language)  // "2 kun oldin"
 */

const UZ_UNITS: { limit: number; div: number; one: (n: number) => string }[] = [
    { limit: 45, div: 1, one: () => "hozirgina" },                         // < 45s
    { limit: 45 * 60, div: 60, one: (n) => `${n} daqiqa oldin` },          // minutes
    { limit: 22 * 3600, div: 3600, one: (n) => `${n} soat oldin` },        // hours
    { limit: 6 * 86400, div: 86400, one: (n) => `${n} kun oldin` },        // days
    { limit: 25 * 86400, div: 7 * 86400, one: (n) => `${n} hafta oldin` }, // weeks
    { limit: 320 * 86400, div: 30 * 86400, one: (n) => `taxminan ${n} oy oldin` }, // months
];

function formatUz(seconds: number): string {
    if (seconds < 0) return "hozirgina";
    for (const u of UZ_UNITS) {
        if (seconds < u.limit) {
            const n = Math.max(1, Math.round(seconds / u.div));
            return u.one(n);
        }
    }
    const years = Math.max(1, Math.round(seconds / (365 * 86400)));
    return `taxminan ${years} yil oldin`;
}

export function formatRelativeTime(
    input: string | number | Date,
    lang: string,
): string {
    const date = input instanceof Date ? input : new Date(input);
    if (Number.isNaN(date.getTime())) return "";

    if (lang === "uz") {
        const seconds = (Date.now() - date.getTime()) / 1000;
        return formatUz(seconds);
    }

    // ru (and any other) → date-fns with the Russian locale for correct grammar.
    return formatDistanceToNow(date, { addSuffix: true, locale: ruLocale });
}
