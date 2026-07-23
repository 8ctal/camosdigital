"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SocialMark } from "@/components/ui/SocialIcons";
import { useLocale } from "@/lib/i18n";
import { CALENDLY_URL, CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";

const SignalField = dynamic(
  () => import("@/components/three/SignalField").then((m) => m.SignalField),
  { ssr: false },
);

const COPY = {
  es: {
    label: "transmisión — abierta",
    heading: "Hablemos de tu negocio.",
    sub: "Agenda 30 minutos. Cuéntanos dónde está atascado tu negocio y te mostramos qué haría un sistema de inteligencia digital al respecto.",
    open: "abrir en calendly",
    response: "// respuesta en menos de 24 horas",
    loading: "// cargando calendario…",
    iframeTitle: "Calendario para agendar una llamada de 30 minutos",
  },
  en: {
    label: "transmission — open",
    heading: "Let's talk about your business.",
    sub: "Book 30 minutes. Tell us where your business is stuck and we'll show you what a digital-intelligence system would do about it.",
    open: "open in calendly",
    response: "// response within 24 hours",
    loading: "// loading calendar…",
    iframeTitle: "Calendar to book a 30-minute call",
  },
} as const;

/**
 * Mounts the Calendly inline widget as a direct iframe (no third-party
 * script) once the section approaches the viewport. Brand colors ride in
 * as query params; the external link below is the always-working fallback.
 */
function useCalendlySrc(ref: React.RefObject<HTMLElement | null>) {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const params = new URLSearchParams({
          embed_domain: window.location.host,
          embed_type: "Inline",
          hide_gdpr_banner: "1",
          background_color: "121218",
          text_color: "ffffff",
          primary_color: "8189fe",
        });
        setSrc(`${CALENDLY_URL}?${params.toString()}`);
      },
      { rootMargin: "600px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref]);

  return src;
}

/**
 * The finale — the signal from the hero returns behind the booking
 * calendar. The primary action lives here, embedded; no form, no friction.
 */
export function FinalCta() {
  const ref = useRef<HTMLElement>(null);
  const t = COPY[useLocale()];
  const calendlySrc = useCalendlySrc(ref);

  return (
    <section
      ref={ref}
      id="contact"
      className="relative overflow-hidden bg-bg0 px-[var(--spacing-gutter)] py-[var(--spacing-section)]"
    >
      <SignalField className="absolute inset-0" opacity={0.45} />

      {/* legibility veil — the signal stays behind the words */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, #0b0b0d 0%, transparent 30%, transparent 75%, #0b0b0d 100%)",
        }}
        aria-hidden="true"
      />

      <Reveal className="relative mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-2 lg:gap-12">
        <div className="max-sm:text-center">
          <SectionLabel>{t.label}</SectionLabel>

          <h2 data-reveal className="text-hero mt-8 font-bold text-txt0">
            {t.heading}
          </h2>

          <p data-reveal className="mt-8 max-w-xl text-txt1 max-sm:mx-auto">
            {t.sub}
          </p>

          <div
            data-reveal
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4 max-sm:justify-center"
          >
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-txt1 underline decoration-line underline-offset-4 transition-colors duration-200 hover:text-txt0 hover:decoration-accent2"
            >
              {t.open} ↗
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="text-sm text-txt1 underline decoration-line underline-offset-4 transition-colors duration-200 hover:text-txt0 hover:decoration-accent2"
            >
              {CONTACT_EMAIL}
            </a>
          </div>

          {/* the two networks CAMOS actually keeps alive */}
          <div
            data-reveal
            className="mt-8 flex items-center gap-3 max-sm:justify-center"
          >
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-txt2 transition-colors duration-200 hover:border-[rgba(129,137,254,0.45)] hover:bg-hover-accent hover:text-txt0"
              >
                <SocialMark icon={link.icon} className="h-4 w-4" />
              </a>
            ))}
          </div>

          <p data-reveal className="annotation mt-12">
            {t.response}
          </p>
        </div>

        {/* the calendar itself — panel chrome around the lazy iframe */}
        <div
          data-reveal
          className="relative h-[700px] overflow-hidden rounded-2xl border border-line bg-bg1"
        >
          {calendlySrc ? (
            <iframe
              src={calendlySrc}
              title={t.iframeTitle}
              className="h-full w-full"
              loading="lazy"
            />
          ) : (
            <p className="annotation absolute inset-0 flex items-center justify-center">
              {t.loading}
            </p>
          )}
        </div>
      </Reveal>
    </section>
  );
}
