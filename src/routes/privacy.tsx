import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AltArrowLeft } from "@solar-icons/react";

export const Route = createFileRoute("/privacy")({
    component: PrivacyPage,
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

function Notice({ variant, children }: { variant: "warning" | "info"; children: React.ReactNode }) {
    const styles = {
        warning: "bg-amber-50 dark:bg-amber-500/10 border-amber-100 dark:border-amber-500/20 text-amber-800 dark:text-amber-300",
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

function MetaCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl bg-black/[0.025] dark:bg-white/[0.03] border border-black/[0.05] dark:border-white/[0.05] px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-widest text-text-tertiary mb-0.5">{label}</p>
            <p className="text-[13px] font-medium text-text-primary">{value}</p>
        </div>
    );
}

function PrivacyPage() {
    const { t } = useTranslation();

    return (
        <div className="min-h-[100dvh] bg-surface">
            <div className="sticky top-0 z-10 bg-white/80 dark:bg-black/60 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.06]">
                <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
                    <Link to="/login">
                        <button className="w-8 h-8 rounded-full flex items-center justify-center bg-black/[0.04] dark:bg-white/[0.06] text-text-secondary active:scale-90 transition-all">
                            <AltArrowLeft size={16} />
                        </button>
                    </Link>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-text-primary truncate">{t("legal.privacy.title")}</p>
                        <p className="text-[10px] text-text-tertiary">{t("legal.effectiveDate")}</p>
                    </div>
                    <span className="text-[10px] text-text-tertiary bg-black/[0.04] dark:bg-white/[0.06] px-2 py-1 rounded-full shrink-0">
                        ZRU-547
                    </span>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-8">
                <div className="grid grid-cols-2 gap-2.5 mb-8">
                    <MetaCard label={t("legal.privacy.controller")} value="Zyrak" />
                    <MetaCard label={t("legal.privacy.basis")} value={t("legal.privacy.basisValue")} />
                    <MetaCard label={t("legal.privacy.retention")} value={t("legal.privacy.retentionValue")} />
                    <MetaCard label={t("legal.privacy.location")} value={t("legal.privacy.locationValue")} />
                </div>

                <Section id="priv-1" title={t("legal.privacy.s1.title")}>
                    <p>{t("legal.privacy.s1.intro")}</p>
                    <BulletList items={[
                        t("legal.privacy.s1.item1"),
                        t("legal.privacy.s1.item2"),
                        t("legal.privacy.s1.item3"),
                        t("legal.privacy.s1.item4"),
                        t("legal.privacy.s1.item5"),
                        t("legal.privacy.s1.item6"),
                    ]} />
                </Section>

                <Section id="priv-2" title={t("legal.privacy.s2.title")}>
                    <Notice variant="warning">{t("legal.privacy.s2.notice")}</Notice>
                    <BulletList items={[
                        t("legal.privacy.s2.item1"),
                        t("legal.privacy.s2.item2"),
                        t("legal.privacy.s2.item3"),
                        t("legal.privacy.s2.item4"),
                    ]} />
                    <p>{t("legal.privacy.s2.note")}</p>
                    <Notice variant="info">{t("legal.privacy.s2.rights")}</Notice>
                </Section>

                <Section id="priv-3" title={t("legal.privacy.s3.title")}>
                    <BulletList items={[
                        t("legal.privacy.s3.item1"),
                        t("legal.privacy.s3.item2"),
                        t("legal.privacy.s3.item3"),
                        t("legal.privacy.s3.item4"),
                        t("legal.privacy.s3.item5"),
                    ]} />
                    <p>{t("legal.privacy.s3.noSell")}</p>
                </Section>

                <Section id="priv-4" title={t("legal.privacy.s4.title")}>
                    <BulletList items={[
                        t("legal.privacy.s4.item1"),
                        t("legal.privacy.s4.item2"),
                    ]} />
                    <Notice variant="warning">{t("legal.privacy.s4.transfer")}</Notice>
                </Section>

                <Section id="priv-5" title={t("legal.privacy.s5.title")}>
                    <p>{t("legal.privacy.s5.body")}</p>
                </Section>

                <Section id="priv-6" title={t("legal.privacy.s6.title")}>
                    <p>{t("legal.privacy.s6.body")}</p>
                </Section>

                <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
                    <p className="text-[11px] text-text-tertiary">{t("legal.governingLaw")}</p>
                    <div className="flex gap-4 mt-3">
                        <Link to="/terms" className="text-[12px] text-indigo-500 underline underline-offset-2">{t("legal.tos.title")}</Link>
                        <Link to="/persona-policy" className="text-[12px] text-indigo-500 underline underline-offset-2">{t("legal.persona.title")}</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}