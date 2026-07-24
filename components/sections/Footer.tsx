"use client";

import { useLenis } from "@/components/providers/SmoothScroll";
import { SocialMark } from "@/components/ui/SocialIcons";
import { useLocale } from "@/lib/i18n";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";

const COPY = {
  es: {
    tagline: "Un estudio digital AI-first. Construimos sistemas que aprenden.",
    indexHeading: "índice",
    indexAria: "Índice del sitio",
    elsewhereHeading: "redes",
    elsewhereAria: "Redes",
    internalLinks: [
      { label: "servicios", href: "/servicios" },
      { label: "portafolio", href: "/portafolio" },
      { label: "cotización", href: "/cotizacion" },
      { label: "testimonios", href: "#testimonials" },
      { label: "proceso", href: "#process" },
      { label: "notas", href: "/blog" },
      { label: "contacto", href: "#contact" },
    ],
    writeUs: "escríbenos",
    copyright: "© 2026 camos digital — bogotá · global",
    signOff: "fin de la transmisión",
  },
  en: {
    tagline: "An AI-first digital studio. We build systems that learn.",
    indexHeading: "index",
    indexAria: "Site index",
    elsewhereHeading: "elsewhere",
    elsewhereAria: "Elsewhere",
    internalLinks: [
      { label: "services", href: "/en/services" },
      { label: "work", href: "/en/work" },
      { label: "quote", href: "/en/quote" },
      { label: "testimonials", href: "#testimonials" },
      { label: "process", href: "#process" },
      { label: "notes", href: "/en/blog" },
      { label: "contact", href: "#contact" },
    ],
    writeUs: "write to us",
    copyright: "© 2026 camos digital — bogotá · worldwide",
    signOff: "end of transmission",
  },
} as const;

const linkClass =
  "inline-block cursor-pointer py-1 text-sm text-txt1 transition-colors duration-200 hover:text-txt0";

export function Footer() {
  const { scrollTo } = useLenis();
  const t = COPY[useLocale()];

  return (
    <footer className="border-t border-line bg-bg0 px-[var(--spacing-gutter)] pb-10 pt-16">
      <div className="section-inner">
        <div className="grid gap-12 pb-14 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="text-[0.95rem] font-bold tracking-[0.18em] text-txt0">
              CAMOS
              <span className="caret" aria-hidden="true" />
            </p>
            <p className="mt-4 max-w-xs text-sm text-txt2">{t.tagline}</p>

            <p className="annotation mt-8">{t.writeUs}</p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-2 inline-block text-sm text-txt1 underline decoration-line underline-offset-4 transition-colors duration-200 hover:text-txt0 hover:decoration-accent2"
            >
              {CONTACT_EMAIL}
            </a>
          </div>

          <nav className="md:col-span-3" aria-label={t.indexAria}>
            <p className="annotation mb-4">{t.indexHeading}</p>
            <ul className="space-y-2.5">
              {t.internalLinks.map((link) => {
                const isHash = link.href.startsWith("#");
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className={linkClass}
                      onClick={
                        isHash
                          ? (e) => {
                              // in-page anchor → smooth-scroll; routes navigate
                              e.preventDefault();
                              scrollTo(link.href, -80);
                            }
                          : undefined
                      }
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <nav className="md:col-span-3" aria-label={t.elsewhereAria}>
            <p className="annotation mb-4">{t.elsewhereHeading}</p>
            <ul className="space-y-2.5">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${linkClass} flex items-center gap-2.5`}
                  >
                    <SocialMark icon={link.icon} className="h-4 w-4" />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="annotation">{t.copyright}</p>
          <p className="annotation">{t.signOff}</p>
        </div>
      </div>
    </footer>
  );
}
