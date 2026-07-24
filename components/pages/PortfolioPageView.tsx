import type { Locale } from "@/lib/i18n";
import {
  CASE_STUDIES,
  TYPE_LABEL,
} from "@/components/sections/portfolio/caseStudies";
import { PageShell } from "./PageShell";

/**
 * /portafolio — a static, indexable grid of the 18 portfolio pieces (the
 * home page shows them in a 3D ring; here they're crawlable images with
 * captions). PROOF INTEGRITY: these are fictional demo brands built in-house,
 * never presented as clients — the disclaimer says so up front and the copy
 * only ever describes design decisions.
 */

const COPY: Record<
  Locale,
  { kicker: string; h1: string; intro: string; disclaimer: string }
> = {
  es: {
    kicker: "portafolio",
    h1: "Proyectos que hablan por nosotros.",
    intro:
      "Dieciocho productos digitales — marcas, tiendas y plataformas — construidos con el mismo sistema que usaríamos para el tuyo.",
    disclaimer:
      "Todas las piezas son marcas de demostración creadas por CAMOS para mostrar oficio. No son clientes reales y la descripción se limita a decisiones de diseño.",
  },
  en: {
    kicker: "work",
    h1: "Projects that speak for us.",
    intro:
      "Eighteen digital products — brands, stores and platforms — built with the same system we'd use for yours.",
    disclaimer:
      "Every piece is a demo brand created by CAMOS to show craft. They are not real clients, and the copy is limited to design decisions.",
  },
};

export function PortfolioPageView({ locale }: { locale: Locale }) {
  const t = COPY[locale];

  return (
    <PageShell
      locale={locale}
      active="work"
      esHref="/portafolio"
      enHref="/en/work"
    >
      <section className="section bg-paper0">
        <div className="section-inner">
          <header className="max-w-3xl">
            <p className="eyebrow">{t.kicker}</p>
            <h1 className="text-h2 mt-6 font-bold text-ink0">{t.h1}</h1>
            <p className="mt-6 text-lg text-ink1">{t.intro}</p>
            <p className="mt-6 max-w-2xl rounded-xl border border-line-dark bg-paper1 px-5 py-4 text-[0.85rem] leading-relaxed text-ink2">
              {t.disclaimer}
            </p>
          </header>

          <ul className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {CASE_STUDIES.map((study) => (
              <li key={study.slug}>
                <figure className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line-dark bg-paper2">
                  <div className="overflow-hidden">
                    <img
                      src={study.src}
                      alt={`${study.name} — ${study[locale].tagline}`}
                      width={1280}
                      height={960}
                      loading="lazy"
                      decoding="async"
                      className="block aspect-[4/3] w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <figcaption className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="text-[1.05rem] font-bold text-ink0">
                        {study.name}
                      </h2>
                      <span className="rounded-full border border-line-dark bg-paper0 px-2.5 py-1 text-[0.65rem] tracking-[0.06em] text-ink2">
                        {TYPE_LABEL[study.type][locale]}
                      </span>
                    </div>
                    <p className="mt-2 text-[0.85rem] leading-relaxed text-ink1">
                      {study[locale].tagline}
                    </p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </PageShell>
  );
}
