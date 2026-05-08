import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AltArrowLeft } from "@solar-icons/react";

export const Route = createFileRoute("/terms")({
    component: TermsPage,
});

function Section({ id, title, children }: { id?: string; title: string; children: React.ReactNode }) {
    return (
        <section id={id} className="mb-8">
            <h2 className="text-base font-semibold text-text-primary mb-3 pb-2.5 border-b border-black/[0.06] dark:border-white/[0.07]">
                {title}
            </h2>
            <div className="space-y-3 text-sm text-text-secondary leading-relaxed">
                {children}
            </div>
        </section>
    );
}

function LawRef({ children }: { children: React.ReactNode }) {
    return (
        <span className="text-[11px] font-medium text-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 px-1.5 py-0.5 rounded-md">
            {children}
        </span>
    );
}

function Notice({ variant, children }: { variant: "warning" | "danger" | "info"; children: React.ReactNode }) {
    const styles = {
        warning: "bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20 text-amber-800 dark:text-amber-300",
        danger:  "bg-red-50 dark:bg-red-500/10 border-red-100 dark:border-red-500/20 text-red-800 dark:text-red-300",
        info:    "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-100 dark:border-indigo-500/20 text-indigo-800 dark:text-indigo-300",
    }[variant];
    return (
        <div className={`rounded-2xl border px-4 py-3 text-[13px] leading-relaxed ${styles}`}>
            {children}
        </div>
    );
}

function BulletList({ items }: { items: React.ReactNode[] }) {
    return (
        <ul className="space-y-2">
            {items.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0 mt-[7px]" />
                    <span>{item}</span>
                </li>
            ))}
        </ul>
    );
}

function TermsPage() {
    const { t } = useTranslation();

    return (
        <div className="min-h-[100dvh] bg-surface">
            {/* Header */}
            <div className="sticky top-0 z-10 bg-white/80 dark:bg-black/60 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.06]">
                <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
                    <Link to="/login">
                        <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary active:scale-90 transition-all">
                            <AltArrowLeft size={16} />
                        </button>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">{t("legal.tos.title")}</p>
                        <p className="text-[10px] text-text-tertiary">{t("legal.effectiveDate")}</p>
                    </div>
                    <span className="text-[10px] text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-1 rounded-full shrink-0">
                        {t("legal.version")}
                    </span>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-8">

                {/* TOC */}
                <div className="rounded-2xl bg-black/[0.02] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.05] p-4 mb-8">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-text-tertiary mb-3">{t("legal.contents")}</p>
                    <div className="space-y-1.5">
                        {[
                            [t("legal.tos.s1.title"), "#tos-1"],
                            [t("legal.tos.s2.title"), "#tos-2"],
                            [t("legal.tos.s3.title"), "#tos-3"],
                            [t("legal.tos.s4.title"), "#tos-4"],
                            [t("legal.tos.s5.title"), "#tos-5"],
                            [t("legal.tos.s6.title"), "#tos-6"],
                            [t("legal.tos.s7.title"), "#tos-7"],
                            [t("legal.tos.s8.title"), "#tos-8"],
                        ].map(([label, href]) => (
                            <a key={href} href={href} className="block text-[13px] text-indigo-500 hover:underline">
                                {label}
                            </a>
                        ))}
                    </div>
                </div>

                <Section id="tos-1" title={t("legal.tos.s1.title")}>
                    <p>{t("legal.tos.s1.body")}</p>
                </Section>

                <Section id="tos-2" title={t("legal.tos.s2.title")}>
                    <p>{t("legal.tos.s2.body")}</p>
                </Section>

                <Section id="tos-3" title={t("legal.tos.s3.title")}>
                    <p>{t("legal.tos.s3.body")}</p>
                    <Notice variant="info">{t("legal.tos.s3.notice")}</Notice>
                </Section>

                <Section id="tos-4" title={t("legal.tos.s4.title")}>
                    <p>{t("legal.tos.s4.intro")}</p>
                    <BulletList items={[
                        <>{t("legal.tos.s4.item1")} <LawRef>{t("legal.tos.s4.ref1")}</LawRef></>,
                        <>{t("legal.tos.s4.item2")} <LawRef>{t("legal.tos.s4.ref2")}</LawRef></>,
                        <>{t("legal.tos.s4.item3")} <LawRef>{t("legal.tos.s4.ref3")}</LawRef></>,
                        <>{t("legal.tos.s4.item4")} <LawRef>{t("legal.tos.s4.ref4")}</LawRef></>,
                        t("legal.tos.s4.item5"),
                        t("legal.tos.s4.item6"),
                        t("legal.tos.s4.item7"),
                    ]} />
                    <Notice variant="warning">{t("legal.tos.s4.notice")}</Notice>
                </Section>

                <Section id="tos-5" title={t("legal.tos.s5.title")}>
                    <p>{t("legal.tos.s5.intro")}</p>
                    <BulletList items={[
                        t("legal.tos.s5.item1"),
                        t("legal.tos.s5.item2"),
                        <>{t("legal.tos.s5.item3")} <LawRef>{t("legal.tos.s5.ref3")}</LawRef></>,
                        t("legal.tos.s5.item4"),
                    ]} />
                    <p>
                        {t("legal.tos.s5.personaNote")}{" "}
                        <Link to="/persona-policy" className="text-indigo-500 underline underline-offset-2">
                            {t("legal.tos.s5.personaLink")}
                        </Link>.
                    </p>
                </Section>

                <Section id="tos-6" title={t("legal.tos.s6.title")}>
                    <p>{t("legal.tos.s6.body")}</p>
                </Section>

                <Section id="tos-7" title={t("legal.tos.s7.title")}>
                    <p>{t("legal.tos.s7.body")}</p>
                    <Notice variant="danger">{t("legal.tos.s7.notice")}</Notice>
                </Section>

                <Section id="tos-8" title={t("legal.tos.s8.title")}>
                    <p>{t("legal.tos.s8.body")}</p>
                </Section>

                <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
                    <p className="text-[11px] text-text-tertiary">{t("legal.governingLaw")}</p>
                    <div className="flex gap-4 mt-3">
                        <Link to="/privacy" className="text-[12px] text-indigo-500 underline underline-offset-2">{t("legal.privacy.title")}</Link>
                        <Link to="/persona-policy" className="text-[12px] text-indigo-500 underline underline-offset-2">{t("legal.persona.title")}</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}