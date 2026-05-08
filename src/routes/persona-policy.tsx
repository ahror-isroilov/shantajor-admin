import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AltArrowLeft } from "@solar-icons/react";
import { CheckCircle2, XCircle } from "lucide-react";

export const Route = createFileRoute("/persona-policy")({
    component: PersonaPolicyPage,
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <section className="mb-8">
            <h2 className="text-base font-semibold text-text-primary mb-3 pb-2.5 border-b border-black/[0.06] dark:border-white/[0.07]">
                {title}
            </h2>
            <div className="space-y-3 text-sm text-text-secondary leading-relaxed">
                {children}
            </div>
        </section>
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

function RuleCard({ allowed, title, desc, law }: { allowed: boolean; title: string; desc: string; law?: string }) {
    return (
        <div className={`rounded-2xl border p-3.5 ${
            allowed
                ? "border-t-2 border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/5"
                : "border-t-2 border-red-200 dark:border-red-500/30 bg-red-50/50 dark:bg-red-500/5"
        }`}>
            <div className="flex items-center gap-2 mb-1">
                {allowed
                    ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    : <XCircle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                }
                <p className={`text-[12px] font-semibold ${allowed ? "text-emerald-800 dark:text-emerald-300" : "text-red-800 dark:text-red-300"}`}>{title}</p>
            </div>
            <p className="text-[11px] text-text-secondary leading-snug">{desc}</p>
            {law && <p className="text-[10px] text-text-tertiary mt-1.5 font-medium">{law}</p>}
        </div>
    );
}

function PersonaPolicyPage() {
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
                        <p className="text-sm font-semibold text-text-primary truncate">{t("legal.persona.title")}</p>
                        <p className="text-[10px] text-text-tertiary">{t("legal.effectiveDate")}</p>
                    </div>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15 px-2 py-1 rounded-full shrink-0">
                        CUSTOM
                    </span>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-8">

                <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 px-4 py-3 mb-8">
                    <p className="text-[13px] text-indigo-800 dark:text-indigo-300 leading-relaxed">{t("legal.persona.intro")}</p>
                </div>

                <Section title={t("legal.persona.s1.title")}>
                    <div className="grid grid-cols-2 gap-2.5">
                        <RuleCard allowed={true} title={t("legal.persona.s1.a1")} desc={t("legal.persona.s1.a1desc")} />
                        <RuleCard allowed={true} title={t("legal.persona.s1.a2")} desc={t("legal.persona.s1.a2desc")} />
                        <RuleCard allowed={true} title={t("legal.persona.s1.a3")} desc={t("legal.persona.s1.a3desc")} />
                        <RuleCard allowed={true} title={t("legal.persona.s1.a4")} desc={t("legal.persona.s1.a4desc")} />
                    </div>
                </Section>

                <Section title={t("legal.persona.s2.title")}>
                    <div className="grid grid-cols-2 gap-2.5">
                        <RuleCard allowed={false} title={t("legal.persona.s2.f1")} desc={t("legal.persona.s2.f1desc")} law={t("legal.persona.s2.f1law")} />
                        <RuleCard allowed={false} title={t("legal.persona.s2.f2")} desc={t("legal.persona.s2.f2desc")} law={t("legal.persona.s2.f2law")} />
                        <RuleCard allowed={false} title={t("legal.persona.s2.f3")} desc={t("legal.persona.s2.f3desc")} law={t("legal.persona.s2.f3law")} />
                        <RuleCard allowed={false} title={t("legal.persona.s2.f4")} desc={t("legal.persona.s2.f4desc")} />
                        <RuleCard allowed={false} title={t("legal.persona.s2.f5")} desc={t("legal.persona.s2.f5desc")} />
                        <RuleCard allowed={false} title={t("legal.persona.s2.f6")} desc={t("legal.persona.s2.f6desc")} law={t("legal.persona.s2.f6law")} />
                    </div>
                </Section>

                <Section title={t("legal.persona.s3.title")}>
                    <BulletList items={[
                        t("legal.persona.s3.item1"),
                        t("legal.persona.s3.item2"),
                        t("legal.persona.s3.item3"),
                        t("legal.persona.s3.item4"),
                    ]} />
                </Section>

                <Section title={t("legal.persona.s4.title")}>
                    <BulletList items={[
                        t("legal.persona.s4.item1"),
                        t("legal.persona.s4.item2"),
                        t("legal.persona.s4.item3"),
                    ]} />
                </Section>

                <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.06]">
                    <p className="text-[11px] text-text-tertiary">{t("legal.governingLaw")}</p>
                    <div className="flex gap-4 mt-3">
                        <Link to="/terms" className="text-[12px] text-indigo-500 underline underline-offset-2">{t("legal.tos.title")}</Link>
                        <Link to="/privacy" className="text-[12px] text-indigo-500 underline underline-offset-2">{t("legal.privacy.title")}</Link>
                    </div>
                </div>
            </div>
        </div>
    );
}