import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { CALENDLY_URL, CONTACT_EMAIL } from "@/lib/site";

const COPY = {
  es: {
    home: "CAMOS",
    back: "volver al sitio",
    ctaHeading: "¿Listo para construir lo tuyo?",
    ctaBody: "Marca, software y marketing en un solo sistema.",
    book: "agendar llamada",
    write: "escríbenos",
  },
  en: {
    home: "CAMOS",
    back: "back to the site",
    ctaHeading: "Ready to build yours?",
    ctaBody: "Brand, software and marketing in one system.",
    book: "book a call",
    write: "write to us",
  },
} as const;

/**
 * Minimal chrome for the blog routes (which live outside the one-page
 * Landing): a slim header that returns to the site and a closing CTA band.
 * Server component — pure markup.
 */
export function BlogChrome({
  locale,
  children,
}: {
  locale: Locale;
  children: ReactNode;
}) {
  const t = COPY[locale];
  // localePath lives in a client module; inline it for this server component
  const home = locale === "es" ? "/" : "/en";

  return (
    <div className="min-h-svh bg-paper0" data-surface="light">
      <header className="sticky top-0 z-40 border-b border-line-dark bg-paper0/85 backdrop-blur-md">
        <div className="section-inner flex h-16 items-center justify-between px-[var(--spacing-gutter)]">
          <a
            href={home}
            className="text-[0.95rem] font-bold tracking-[0.18em] text-ink0"
          >
            {t.home}
            <span className="caret" aria-hidden="true" />
          </a>
          <a
            href={home}
            className="text-[0.8rem] tracking-[0.06em] text-ink1 transition-colors duration-200 hover:text-ink0"
          >
            ← {t.back}
          </a>
        </div>
      </header>

      <main>{children}</main>

      <section className="section bg-paper1">
        <div className="section-inner flex flex-col items-center gap-6 text-center">
          <h2 className="text-h2 max-w-2xl font-bold text-ink0">
            {t.ctaHeading}
          </h2>
          <p className="max-w-md text-ink1">{t.ctaBody}</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glow inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-[0.85rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
            >
              {t.book}
              <span aria-hidden="true">→</span>
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-line-dark px-5 text-[0.85rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
            >
              {t.write}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
