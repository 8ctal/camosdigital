"use client";

import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight, Check, X } from "lucide-react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { gsap } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";
import { CALENDLY_URL } from "@/lib/site";
import { TYPE_LABEL, type CaseStudy } from "./caseStudies";

type CaseStudyOverlayProps = {
  study: CaseStudy;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  /** "3 / 18" position readout */
  position: string;
};

const COPY = {
  es: {
    close: "cerrar",
    challenge: "el reto",
    approach: "cómo lo resolvimos",
    highlights: "qué construimos",
    stack: "stack",
    disclaimer:
      "// pieza de portafolio — marca de demostración creada por CAMOS, no es un cliente real",
    quote: "quiero algo así",
    book: "agendar llamada",
    prev: "anterior",
    next: "siguiente",
    dialogLabel: "Detalle del proyecto",
  },
  en: {
    close: "close",
    challenge: "the challenge",
    approach: "how we solved it",
    highlights: "what we built",
    stack: "stack",
    disclaimer:
      "// portfolio piece — demo brand created by CAMOS, not a real client",
    quote: "I want something like this",
    book: "book a call",
    prev: "previous",
    next: "next",
    dialogLabel: "Project detail",
  },
} as const;

/**
 * The dedicated case-study surface: a light sheet that takes over the screen
 * when a ring card is opened. Page scroll is frozen while it lives, Escape
 * and the scrim close it, arrows walk the collection, and focus is trapped
 * inside the dialog. Every sheet states plainly that the brand is a demo.
 */
export function CaseStudyOverlay({
  study,
  onClose,
  onPrev,
  onNext,
  position,
}: CaseStudyOverlayProps) {
  const locale = useLocale();
  const t = COPY[locale];
  const copy = study[locale];
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { setStopped, scrollTo } = useLenis();

  // freeze the page underneath for as long as the sheet is mounted
  useEffect(() => {
    setStopped(true);
    return () => setStopped(false);
    // setStopped is stable for the provider's lifetime
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keyboard: escape closes, arrows walk, tab stays inside
  useEffect(() => {
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "ArrowLeft") {
        onPrev();
        return;
      }
      if (e.key === "ArrowRight") {
        onNext();
        return;
      }
      if (e.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, onPrev, onNext]);

  // entrance + per-study refresh (the sheet stays mounted while you walk)
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    scrollRef.current?.scrollTo({ top: 0 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      panel,
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: "expo.out", overwrite: "auto" },
    );
  }, [study.slug]);

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`${t.dialogLabel} — ${study.name}`}
    >
      <button
        type="button"
        aria-label={t.close}
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-bg0/80 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        data-surface="light"
        data-lenis-prevent
        className="relative flex max-h-[94svh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-line-dark bg-paper0 shadow-[0_-20px_80px_-30px_rgba(0,0,0,0.8)] sm:max-h-[90svh] sm:rounded-3xl"
      >
        {/* header — stays put while the body scrolls */}
        <header className="flex items-center gap-4 border-b border-line-dark bg-paper0/95 px-5 py-4 backdrop-blur-sm sm:px-8">
          <div className="min-w-0">
            <p className="truncate text-lg font-bold text-ink0">{study.name}</p>
            <p className="annotation mt-0.5 truncate">
              {TYPE_LABEL[study.type][locale]} · {copy.sector}
            </p>
          </div>

          <span className="annotation ml-auto hidden sm:block">{position}</span>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line-dark text-ink1 transition-colors duration-200 hover:border-accent hover:bg-hover-accent-dark hover:text-ink0"
          >
            <X className="h-4 w-4" strokeWidth={2} />
          </button>
        </header>

        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto">
          {/* the piece itself */}
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-paper1">
            <img
              src={study.src}
              alt={`${study.name} — ${TYPE_LABEL[study.type][locale]}`}
              className="h-full w-full object-cover object-top"
              loading="eager"
              decoding="async"
              draggable={false}
            />
          </div>

          <div className="px-5 py-9 sm:px-8 sm:py-12">
            <p className="text-h3 max-w-2xl font-bold text-ink0">
              {copy.tagline}
            </p>

            <div className="mt-10 grid gap-10 md:grid-cols-2">
              <section>
                <p className="eyebrow">{t.challenge}</p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink1">
                  {copy.challenge}
                </p>
              </section>
              <section>
                <p className="eyebrow">{t.approach}</p>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-ink1">
                  {copy.approach}
                </p>
              </section>
            </div>

            <section className="mt-10 rounded-2xl border border-line-dark bg-paper2 p-6 sm:p-7">
              <p className="eyebrow">{t.highlights}</p>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {copy.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-[0.9rem] text-ink1">
                    <Check
                      className="mt-1 h-3.5 w-3.5 shrink-0 text-accent"
                      strokeWidth={2.4}
                      aria-hidden="true"
                    />
                    {h}
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line-dark pt-5">
                <span className="annotation mr-1">{t.stack}</span>
                {study.stack.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-line-dark bg-paper0 px-3 py-1 text-[0.6875rem] tracking-[0.06em] text-ink2"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </section>

            <p className="annotation mt-8">{t.disclaimer}</p>
          </div>
        </div>

        {/* footer — walk the collection or start a project */}
        <footer className="flex flex-wrap items-center gap-3 border-t border-line-dark bg-paper1 px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={onPrev}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line-dark px-4 text-[0.8rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
          >
            <span aria-hidden="true">←</span>
            {t.prev}
          </button>
          <button
            type="button"
            onClick={onNext}
            className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line-dark px-4 text-[0.8rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
          >
            {t.next}
            <span aria-hidden="true">→</span>
          </button>

          <div className="ml-auto flex flex-wrap items-center gap-3">
            <a
              href={CALENDLY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-line-dark px-4 text-[0.8rem] text-ink1 transition-colors duration-200 hover:border-accent hover:text-ink0"
            >
              {t.book}
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
            </a>
            <a
              href="#quote"
              onClick={(e) => {
                // close first, then let Lenis take the page to the builder
                e.preventDefault();
                onClose();
                requestAnimationFrame(() => scrollTo("#quote", -80));
              }}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-[0.8rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
            >
              {t.quote}
              <span aria-hidden="true">→</span>
            </a>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
