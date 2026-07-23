"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useLocale } from "@/lib/i18n";
import { CALENDLY_URL, CONTACT_EMAIL } from "@/lib/site";

type Qa = { q: string; a: string };

const COPY = {
  es: {
    label: "preguntas frecuentes",
    heading: "Lo que todos preguntan antes de contratar.",
    body: "Sin rodeos. Si queda algo por resolver, escríbenos y te respondemos igual de directo.",
    items: [
      {
        q: "¿Cuánto cuesta un proyecto?",
        a: "Depende del alcance, y por eso no vendemos paquetes cerrados de catálogo. Después de una llamada de 30 minutos recibes una propuesta con alcance definido y precio fijo: lo que ves es lo que pagas, sin horas sorpresa.",
      },
      {
        q: "¿Cuánto tarda?",
        a: "Una landing suele estar en producción en 2 o 3 semanas. Un sitio corporativo o una tienda toman entre 4 y 8 semanas. El software a medida y las apps móviles dependen del alcance, y el cronograma queda por escrito en la propuesta antes de empezar.",
      },
      {
        q: "¿Puedo contratar un solo servicio?",
        a: "Sí. Puedes tomar solo la marca, solo el software o solo el marketing. Trabajan mejor juntos, pero no te obligamos a comprarlo todo para empezar.",
      },
      {
        q: "¿El sitio y el código quedan a mi nombre?",
        a: "Sí. Dominio, hosting, código y cuentas de analítica quedan a tu nombre y con tus accesos. Si algún día quieres seguir con otro equipo, te llevas todo.",
      },
      {
        q: "¿Hacen aplicaciones móviles?",
        a: "Sí, para iOS y Android desde una sola base de código, conectadas a la misma marca y a los mismos datos del sitio. También construimos paneles internos y herramientas a la medida de tu operación.",
      },
      {
        q: "¿Trabajan con negocios fuera de Colombia?",
        a: "Trabajamos 100% en remoto, así que la ubicación no es un problema. Las reuniones son por video y el avance vive en un enlace de pruebas que puedes abrir cuando quieras.",
      },
      {
        q: "¿Qué pasa después del lanzamiento?",
        a: "Puedes quedarte con el plan de crecimiento mensual (datos, contenido, experimentos y automatizaciones) o quedarte solo con el sitio. No hay contratos que te amarren para poder lanzar.",
      },
      {
        q: "¿Cómo empezamos?",
        a: "De dos formas: agendas una llamada de 30 minutos o armas tu cotización en esta misma página. Cualquiera de las dos termina en una propuesta con precio fijo.",
      },
    ] as readonly Qa[],
    stillHeading: "¿Falta algo por preguntar?",
    stillBody: "Escríbenos directo o agenda 30 minutos. Sin formularios eternos.",
    book: "agendar llamada",
    quote: "armar cotización",
  },
  en: {
    label: "frequently asked",
    heading: "What everyone asks before hiring.",
    body: "Straight answers. If something is still open, write to us and we'll answer just as directly.",
    items: [
      {
        q: "How much does a project cost?",
        a: "It depends on scope, which is why we don't sell off-the-shelf packages. After a 30-minute call you get a proposal with defined scope and a fixed price: what you see is what you pay, with no surprise hours.",
      },
      {
        q: "How long does it take?",
        a: "A landing page is usually in production in 2 to 3 weeks. A corporate site or a store takes 4 to 8 weeks. Custom software and mobile apps depend on scope, and the schedule is written into the proposal before we start.",
      },
      {
        q: "Can I hire just one service?",
        a: "Yes. Take only the brand, only the software or only the marketing. They work better together, but you don't have to buy everything to start.",
      },
      {
        q: "Do the site and the code belong to me?",
        a: "Yes. Domain, hosting, code and analytics accounts are in your name with your access. If you ever want to continue with another team, you take everything with you.",
      },
      {
        q: "Do you build mobile apps?",
        a: "Yes, for iOS and Android from a single codebase, wired to the same brand and the same data as the site. We also build internal dashboards and tools shaped to your operation.",
      },
      {
        q: "Do you work with businesses outside Colombia?",
        a: "We work fully remote, so location is not a problem. Meetings happen over video and progress lives on a staging link you can open whenever you want.",
      },
      {
        q: "What happens after launch?",
        a: "You can keep the monthly growth plan (data, content, experiments and automations) or keep just the site. There are no contracts locking you in to launch.",
      },
      {
        q: "How do we start?",
        a: "Two ways: book a 30-minute call or build your quote right on this page. Either one ends in a proposal with a fixed price.",
      },
    ] as readonly Qa[],
    stillHeading: "Still something to ask?",
    stillBody: "Write to us directly or book 30 minutes. No endless forms.",
    book: "book a call",
    quote: "build a quote",
  },
} as const;

/**
 * The objection-handling chapter: one question open at a time on a light
 * surface, plus a FAQPage JSON-LD block so the same answers can surface in
 * search results and AI answers (the GEO argument the site itself makes).
 */
export function Faq() {
  const t = COPY[useLocale()];
  const { scrollTo } = useLenis();
  const [open, setOpen] = useState(0);

  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: t.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <section id="faq" data-surface="light" className="section bg-paper1">
      <script
        type="application/ld+json"
        // static, first-party copy — no user input reaches this string
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="section-inner">
        <Reveal className="mx-auto max-w-3xl text-center">
          <SectionLabel>{t.label}</SectionLabel>
          <h2 data-reveal className="text-h2 mt-6 font-bold text-ink0">
            {t.heading}
          </h2>
          <p data-reveal className="mx-auto mt-6 max-w-xl text-ink1">
            {t.body}
          </p>
        </Reveal>

        <Reveal className="mx-auto mt-16 max-w-3xl">
          <ul data-reveal className="divide-y divide-line-dark border-y border-line-dark">
            {t.items.map((item, i) => {
              const isOpen = i === open;
              return (
                <li key={item.q}>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      className="group flex w-full cursor-pointer items-center gap-5 py-6 text-left"
                    >
                      <span
                        className={`flex-1 text-[1.05rem] font-semibold transition-colors duration-200 ${
                          isOpen ? "text-ink0" : "text-ink1 group-hover:text-ink0"
                        }`}
                      >
                        {item.q}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-colors duration-300 ${
                          isOpen
                            ? "border-accent bg-accent text-white"
                            : "border-line-dark text-ink2 group-hover:border-accent group-hover:text-accent"
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="h-4 w-4" strokeWidth={2} />
                        ) : (
                          <Plus className="h-4 w-4" strokeWidth={2} />
                        )}
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`faq-panel-${i}`}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-7 pr-14 text-[0.9rem] leading-relaxed text-ink1">
                        {item.a}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <div
            data-reveal
            className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-line-dark bg-paper2 p-7 sm:p-9"
          >
            <div className="min-w-0">
              <p className="text-lg font-bold text-ink0">{t.stillHeading}</p>
              <p className="mt-2 text-[0.9rem] text-ink1">{t.stillBody}</p>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="mt-3 inline-block text-[0.85rem] text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-200 hover:decoration-accent"
              >
                {CONTACT_EMAIL}
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#quote"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("#quote", -80);
                }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-line-dark px-5 text-[0.85rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
              >
                {t.quote}
              </a>
              <a
                href={CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-glow inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-[0.85rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
              >
                {t.book}
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
