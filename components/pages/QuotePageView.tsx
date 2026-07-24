import type { Locale } from "@/lib/i18n";
import { Quote } from "@/components/sections/Quote";
import { PageShell } from "./PageShell";

/**
 * /cotizacion — the quote builder on its own page. Reuses the same
 * client-side `Quote` (no backend, composes a mailto brief), wrapped in a
 * page intro so it stands alone as an indexable destination.
 */

const COPY: Record<Locale, { kicker: string; h1: string; intro: string }> = {
  es: {
    kicker: "cotización",
    h1: "Pide tu cotización, sin reuniones eternas.",
    intro:
      "Marca lo que necesitas y cuéntanos dónde estás hoy. Te devolvemos una propuesta con alcance cerrado y precio fijo en 48 horas hábiles — sin letra pequeña ni horas sorpresa.",
  },
  en: {
    kicker: "quote",
    h1: "Get your quote, without the endless meetings.",
    intro:
      "Tick what you need and tell us where you are today. You get back a proposal with closed scope and a fixed price within 48 business hours — no fine print, no surprise hours.",
  },
};

export function QuotePageView({ locale }: { locale: Locale }) {
  const t = COPY[locale];

  return (
    <PageShell
      locale={locale}
      active="quote"
      esHref="/cotizacion"
      enHref="/en/quote"
    >
      <section className="bg-paper0 pb-2 pt-24 lg:pt-32">
        <div className="section-inner max-w-3xl">
          <p className="eyebrow">{t.kicker}</p>
          <h1 className="text-h2 mt-6 font-bold text-ink0">{t.h1}</h1>
          <p className="mt-6 text-lg text-ink1">{t.intro}</p>
        </div>
      </section>

      <Quote />
    </PageShell>
  );
}
