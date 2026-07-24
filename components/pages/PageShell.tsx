import type { ReactNode } from "react";
import type { Locale } from "@/lib/i18n";
import { CALENDLY_URL, CONTACT_EMAIL } from "@/lib/site";

/**
 * Chrome for the standalone marketing pages (servicios / portafolio /
 * cotización) that live outside the one-page Landing. A slim header that
 * navigates between them and home, a closing CTA band, and a footer index —
 * so each page cross-links to the others (internal linking the homepage's
 * hash nav can't give the crawler). Server component: pure, route-based links,
 * no hash scrolling.
 */

type NavKey = "services" | "work" | "quote" | "notes";

type Shell = {
  home: string;
  nav: readonly { key: NavKey; label: string; href: string }[];
  book: string;
  write: string;
  backHome: string;
  ctaHeading: string;
  ctaBody: string;
  indexHeading: string;
  copyright: string;
};

const COPY: Record<Locale, Shell> = {
  es: {
    home: "/",
    nav: [
      { key: "services", label: "servicios", href: "/servicios" },
      { key: "work", label: "portafolio", href: "/portafolio" },
      { key: "quote", label: "cotización", href: "/cotizacion" },
      { key: "notes", label: "notas", href: "/blog" },
    ],
    book: "agendar llamada",
    write: "escríbenos",
    backHome: "volver al inicio",
    ctaHeading: "¿Listo para construir lo tuyo?",
    ctaBody: "Marca, software y marketing en un solo sistema.",
    indexHeading: "índice",
    copyright: "© 2026 camos digital — bogotá · global",
  },
  en: {
    home: "/en",
    nav: [
      { key: "services", label: "services", href: "/en/services" },
      { key: "work", label: "work", href: "/en/work" },
      { key: "quote", label: "quote", href: "/en/quote" },
      { key: "notes", label: "notes", href: "/en/blog" },
    ],
    book: "book a call",
    write: "write to us",
    backHome: "back to home",
    ctaHeading: "Ready to build yours?",
    ctaBody: "Brand, software and marketing in one system.",
    indexHeading: "index",
    copyright: "© 2026 camos digital — bogotá · worldwide",
  },
};

export function PageShell({
  locale,
  active,
  esHref,
  enHref,
  children,
}: {
  locale: Locale;
  active: NavKey;
  /** this same page in each locale, for the language toggle */
  esHref: string;
  enHref: string;
  children: ReactNode;
}) {
  const t = COPY[locale];

  return (
    <div className="min-h-svh bg-paper0" data-surface="light">
      <header className="sticky top-0 z-40 border-b border-line-dark bg-paper0/85 backdrop-blur-md">
        <div className="section-inner flex h-16 items-center justify-between gap-6 px-[var(--spacing-gutter)]">
          <a
            href={t.home}
            className="shrink-0 text-[0.95rem] font-bold tracking-[0.18em] text-ink0"
          >
            CAMOS
            <span className="caret" aria-hidden="true" />
          </a>

          <nav
            aria-label={locale === "es" ? "Secciones" : "Sections"}
            className="hidden items-center gap-7 md:flex"
          >
            {t.nav.map((item) => (
              <a
                key={item.key}
                href={item.href}
                aria-current={item.key === active ? "page" : undefined}
                className={`text-[0.85rem] transition-colors duration-200 hover:text-ink0 ${
                  item.key === active
                    ? "font-semibold text-ink0"
                    : "text-ink1"
                }`}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <span className="text-[0.75rem] tracking-[0.06em] text-ink2">
              <a
                href={esHref}
                aria-current={locale === "es" ? "true" : undefined}
                className={
                  locale === "es"
                    ? "font-semibold text-ink0"
                    : "transition-colors duration-200 hover:text-ink0"
                }
              >
                es
              </a>
              <span aria-hidden="true"> · </span>
              <a
                href={enHref}
                aria-current={locale === "en" ? "true" : undefined}
                className={
                  locale === "en"
                    ? "font-semibold text-ink0"
                    : "transition-colors duration-200 hover:text-ink0"
                }
              >
                en
              </a>
            </span>
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-glow inline-flex h-9 items-center rounded-full bg-accent px-4 text-[0.8rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
            >
              {t.book}
            </a>
          </div>
        </div>
      </header>

      <main>{children}</main>

      {/* closing CTA band */}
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
              className="btn-glow inline-flex h-11 items-center rounded-full bg-accent px-6 text-[0.85rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
            >
              {t.book}
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex h-11 items-center rounded-full border border-line-dark px-5 text-[0.85rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
            >
              {t.write}
            </a>
          </div>
        </div>
      </section>

      {/* footer index — cross-links every standalone page + home */}
      <footer className="border-t border-line-dark bg-paper0 px-[var(--spacing-gutter)] py-10">
        <div className="section-inner flex flex-col items-center gap-6 text-center">
          <nav
            aria-label={t.indexHeading}
            className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2"
          >
            <a
              href={t.home}
              className="text-[0.85rem] text-ink1 transition-colors duration-200 hover:text-ink0"
            >
              {t.backHome}
            </a>
            {t.nav.map((item) => (
              <a
                key={item.key}
                href={item.href}
                className="text-[0.85rem] text-ink1 transition-colors duration-200 hover:text-ink0"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <p className="annotation">{t.copyright}</p>
        </div>
      </footer>
    </div>
  );
}
