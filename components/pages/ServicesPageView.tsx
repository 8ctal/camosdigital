import type { Locale } from "@/lib/i18n";
import { PageShell } from "./PageShell";

/**
 * /servicios — the offer in full, one dedicated page per the SEO plan. Deeper
 * than the landing teaser: each pillar gets its illustration and a concrete
 * "what's included" list so the page ranks for specific service terms and
 * gives Google a real page (not a hash anchor) to surface under the brand.
 */

type Pillar = {
  color: string;
  image: string;
  name: string;
  tagline: string;
  body: string;
  includes: readonly string[];
};

const COPY: Record<
  Locale,
  {
    kicker: string;
    h1: string;
    intro: string;
    includesLabel: string;
    quoteCta: string;
    quoteHref: string;
    workCta: string;
    workHref: string;
    pillars: readonly Pillar[];
  }
> = {
  es: {
    kicker: "servicios",
    h1: "Un solo sistema, tres movimientos.",
    intro:
      "Diseñamos la marca, construimos el software a medida y lo hacemos crecer con marketing. Puedes tomar uno o los tres — pero trabajan mejor juntos.",
    includesLabel: "qué incluye",
    quoteCta: "armar mi cotización",
    quoteHref: "/cotizacion",
    workCta: "ver el portafolio",
    workHref: "/portafolio",
    pillars: [
      {
        color: "#523eed",
        image: "/services/brand.webp",
        name: "Diseña la marca",
        tagline: "Identidad que se reconoce en dos segundos.",
        body: "Una marca no es solo un logo: es cómo suena, qué colores usa y cómo se comporta en cada lugar donde aparece. Construimos ese sistema completo para que te veas igual de sólido en la web, en redes y en impreso.",
        includes: [
          "Naming y voz de marca",
          "Identidad visual: logo, color y tipografía",
          "Sistema y guía de marca con plantillas",
          "Aplicaciones para web, redes e impreso",
        ],
      },
      {
        color: "#0ea5b7",
        image: "/services/software.webp",
        name: "Crea el software",
        tagline: "Web, apps y automatizaciones a tu medida.",
        body: "Producto digital hecho para tu operación, no plantillas. Desde un sitio que vende hasta una app móvil, un chatbot o una automatización que te quita trabajo manual — construido para que sea tuyo y puedas crecer sobre él.",
        includes: [
          "Sitios web y landing pages que convierten",
          "Tiendas online (e-commerce)",
          "Apps móviles",
          "Chatbots con IA y automatizaciones",
        ],
      },
      {
        color: "#ec6a3c",
        image: "/services/growth.webp",
        name: "Hazla crecer",
        tagline: "Que te encuentren, te citen y te elijan.",
        body: "De nada sirve un gran producto si nadie lo encuentra. Trabajamos para que aparezcas en Google y dentro de las respuestas de la IA, con campañas y automatización que mejoran los números mes a mes.",
        includes: [
          "SEO técnico y de contenido",
          "GEO: aparecer dentro de las respuestas de IA",
          "Campañas en Meta (Facebook e Instagram)",
          "Automatización con datos y reportes",
        ],
      },
    ],
  },
  en: {
    kicker: "services",
    h1: "One system, three moves.",
    intro:
      "We design the brand, build the custom software and grow it with marketing. Take one or all three — but they work better together.",
    includesLabel: "what's included",
    quoteCta: "build my quote",
    quoteHref: "/en/quote",
    workCta: "see the work",
    workHref: "/en/work",
    pillars: [
      {
        color: "#523eed",
        image: "/services/brand.webp",
        name: "Design the brand",
        tagline: "An identity people recognise in two seconds.",
        body: "A brand is more than a logo: it's how it sounds, which colours it uses and how it behaves everywhere it shows up. We build that whole system so you look just as solid on the web, on social and in print.",
        includes: [
          "Naming and brand voice",
          "Visual identity: logo, colour and type",
          "Brand system and guidelines with templates",
          "Applications for web, social and print",
        ],
      },
      {
        color: "#0ea5b7",
        image: "/services/software.webp",
        name: "Build the software",
        tagline: "Web, apps and automations, made to measure.",
        body: "Digital product built for your operation, not templates. From a site that sells to a mobile app, a chatbot or an automation that removes manual work — built so it's yours and you can grow on top of it.",
        includes: [
          "Websites and landing pages that convert",
          "Online stores (e-commerce)",
          "Mobile apps",
          "AI chatbots and automations",
        ],
      },
      {
        color: "#ec6a3c",
        image: "/services/growth.webp",
        name: "Grow it",
        tagline: "Get found, get cited, get chosen.",
        body: "A great product is useless if nobody finds it. We work to get you onto Google and inside AI answers, with campaigns and automation that move the numbers month over month.",
        includes: [
          "Technical and content SEO",
          "GEO: showing up inside AI answers",
          "Meta campaigns (Facebook and Instagram)",
          "Data automation and reporting",
        ],
      },
    ],
  },
};

export function ServicesPageView({ locale }: { locale: Locale }) {
  const t = COPY[locale];

  return (
    <PageShell
      locale={locale}
      active="services"
      esHref="/servicios"
      enHref="/en/services"
    >
      <section className="section bg-paper0">
        <div className="section-inner">
          <header className="max-w-3xl">
            <p className="eyebrow">{t.kicker}</p>
            <h1 className="text-h2 mt-6 font-bold text-ink0">{t.h1}</h1>
            <p className="mt-6 text-lg text-ink1">{t.intro}</p>
          </header>

          <div className="mt-20 space-y-20 lg:space-y-28">
            {t.pillars.map((pillar, i) => (
              <article
                key={pillar.name}
                className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16"
              >
                <div className={i % 2 === 1 ? "lg:order-2" : undefined}>
                  <img
                    src={pillar.image}
                    alt={`${pillar.name} — CAMOS Digital`}
                    width={1040}
                    height={1040}
                    loading={i === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="block w-full rounded-2xl border border-line-dark"
                  />
                </div>

                <div className={i % 2 === 1 ? "lg:order-1" : undefined}>
                  <span
                    aria-hidden="true"
                    className="text-[3rem] font-bold leading-none tracking-[-0.04em]"
                    style={{ color: `${pillar.color}2e` }}
                  >
                    {`0${i + 1}`}
                  </span>
                  <h2 className="text-h3 mt-3 font-bold text-ink0">
                    {pillar.name}
                  </h2>
                  <p className="mt-2 text-[0.95rem] font-semibold text-ink1">
                    {pillar.tagline}
                  </p>
                  <p className="mt-4 text-ink1">{pillar.body}</p>

                  <p className="annotation mt-8">{t.includesLabel}</p>
                  <ul className="mt-3 space-y-2.5">
                    {pillar.includes.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-[0.95rem] text-ink1"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ backgroundColor: pillar.color }}
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-20 flex flex-wrap items-center gap-4">
            <a
              href={t.quoteHref}
              className="btn-glow inline-flex h-11 items-center rounded-full bg-accent px-6 text-[0.85rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
            >
              {t.quoteCta}
            </a>
            <a
              href={t.workHref}
              className="inline-flex h-11 items-center rounded-full border border-line-dark px-5 text-[0.85rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
            >
              {t.workCta}
            </a>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
