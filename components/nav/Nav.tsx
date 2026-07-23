"use client";

import { useEffect, useState } from "react";
import { Zap, ZapOff } from "lucide-react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { localePath, useLocale, type Locale } from "@/lib/i18n";
import { toggleLite, useLiteMode } from "@/lib/lite";
import { CALENDLY_URL } from "@/lib/site";

const COPY = {
  es: {
    links: [
      { href: "#services", label: "servicios" },
      { href: "#work", label: "portafolio" },
      { href: "#process", label: "proceso" },
      { href: "#quote", label: "cotización" },
    ],
    cta: "agendar llamada",
    ctaShort: "agendar",
    homeAria: "CAMOS Digital — volver arriba",
    liteOn: "Reactivar animaciones",
    liteOff: "Reducir animaciones",
  },
  en: {
    links: [
      { href: "#services", label: "services" },
      { href: "#work", label: "work" },
      { href: "#process", label: "process" },
      { href: "#quote", label: "quote" },
    ],
    cta: "book a call",
    ctaShort: "book",
    homeAria: "CAMOS Digital — back to top",
    liteOn: "Re-enable animations",
    liteOff: "Reduce animations",
  },
} as const;

const TOGGLE_LOCALES: readonly Locale[] = ["es", "en"];
const HEADER_HEIGHT = 64;

/**
 * Watches which surface sits under the fixed header: whenever any
 * [data-surface="light"] section overlaps the 64px header band the nav
 * re-inks itself for paper backgrounds. Checked against live rects on a
 * rAF-throttled scroll tick — IntersectionObserver proved unreliable here
 * because ScrollTrigger pin refreshes shuffle layout mid-scroll.
 */
function useOverLightSurface() {
  const [overLight, setOverLight] = useState(false);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-surface="light"]'),
    );
    if (sections.length === 0) return;

    let raf = 0;
    const check = () => {
      raf = 0;
      const hit = sections.some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < HEADER_HEIGHT && r.bottom > 0;
      });
      setOverLight(hit);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };

    check();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return overLight;
}

export function Nav() {
  const { scrollTo } = useLenis();
  const locale = useLocale();
  const t = COPY[locale];
  const [scrolled, setScrolled] = useState(false);
  const overLight = useOverLightSurface();
  const lite = useLiteMode();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo(href, -80); // clear the 64px fixed header
  };

  const headerBg = !scrolled
    ? "border-b border-transparent bg-transparent"
    : overLight
      ? "border-b border-line-dark bg-paper0/80 backdrop-blur-md"
      : "border-b border-line bg-bg0/75 backdrop-blur-md";

  const inkStrong = overLight ? "text-ink0" : "text-txt0";
  const inkBody = overLight
    ? "text-ink1 hover:text-ink0"
    : "text-txt1 hover:text-txt0";
  const inkMuted = overLight
    ? "text-ink2 hover:text-ink0"
    : "text-txt2 hover:text-txt0";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${headerBg}`}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-[88rem] items-center justify-between px-[var(--spacing-gutter)]"
      >
        <a
          href="#top"
          onClick={go("#top")}
          className={`text-[0.95rem] font-bold tracking-[0.18em] transition-colors duration-300 ${inkStrong}`}
          aria-label={t.homeAria}
        >
          CAMOS
          <span className="caret" aria-hidden="true" />
        </a>

        {/* tighter cluster on phones so the CTA never crowds the logo */}
        <div className="flex items-center gap-3 sm:gap-8">
          <ul className="hidden items-center gap-8 md:flex">
            {t.links.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={go(l.href)}
                  className={`text-[0.8rem] tracking-[0.06em] transition-colors duration-200 ${inkBody}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`btn-glow inline-flex h-10 cursor-pointer items-center justify-center rounded-full border px-3.5 text-[0.8rem] leading-none transition-colors duration-200 sm:px-4 md:h-9 ${
              overLight
                ? "border-ink0/25 text-ink1 hover:border-accent hover:bg-hover-accent-dark hover:text-ink0"
                : "border-white/30 text-txt1 hover:border-[rgba(129,137,254,0.45)] hover:bg-hover-accent hover:text-txt0"
            }`}
          >
            <span className="sm:hidden">{t.ctaShort}</span>
            <span className="hidden sm:inline">{t.cta}</span>
          </a>

          {/* performance switch — kills the WebGL stages and pointer glows */}
          <button
            type="button"
            aria-label={lite ? t.liteOn : t.liteOff}
            aria-pressed={lite}
            title={lite ? t.liteOn : t.liteOff}
            onClick={toggleLite}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-200 ${
              overLight
                ? "border-line-dark text-ink2 hover:border-accent hover:text-ink0"
                : "border-white/20 text-txt2 hover:border-[rgba(129,137,254,0.45)] hover:text-txt0"
            }`}
          >
            {lite ? (
              <ZapOff className="h-3.5 w-3.5" strokeWidth={1.8} />
            ) : (
              <Zap className="h-3.5 w-3.5" strokeWidth={1.8} />
            )}
          </button>

          {/* language toggle — full navigation between root layouts is intended */}
          <div
            role="group"
            aria-label="Cambiar idioma / Change language"
            data-cursor=""
            className="flex items-center gap-2 text-[0.7rem] tracking-[0.18em]"
          >
            {TOGGLE_LOCALES.map((code, i) => (
              <span key={code} className="flex items-center gap-2">
                {i > 0 ? (
                  <span
                    className={`h-3 w-px ${overLight ? "bg-line-dark-strong" : "bg-line-strong"}`}
                    aria-hidden="true"
                  />
                ) : null}
                <a
                  href={localePath(code)}
                  aria-current={code === locale ? "true" : undefined}
                  className={
                    code === locale
                      ? inkStrong
                      : `transition-colors duration-200 ${inkMuted}`
                  }
                >
                  {code}
                </a>
              </span>
            ))}
          </div>
        </div>
      </nav>
    </header>
  );
}
