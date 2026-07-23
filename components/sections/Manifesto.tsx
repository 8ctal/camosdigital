"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { ShaderField } from "@/components/three/ShaderField";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useLocale, type Locale } from "@/lib/i18n";

const DIM_COLOR = "#8b90a0"; // txt2 — scrub start state
const BRIGHT_COLOR = "#ffffff"; // txt0 — scrub end state
const DIM_OPACITY = 0.28; // start opacity, regular words
const DIM_ACCENT_OPACITY = 0.35; // start opacity, accent word ("learn")

/** Normalized timeline length — positions below are fractions of this. */
const TIMELINE_DURATION = 1;
/** All words finish brightening at 40% of the pin; the statement holds after. */
const BRIGHTEN_PORTION = 0.4;
/** Each word brightens across a ~6% window of the scroll range. */
const WORD_WINDOW = 0.06;

type ManifestoWord = {
  text: string;
  /** renders in accent2 at final state ("learn") */
  accent?: boolean;
  /** trailing punctuation kept inside the word span so it never orphan-wraps */
  suffix?: string;
};

/**
 * The sentence, pre-split at author time. Runtime innerText splitting would
 * drop the accent span, so the words are data. One array per visual line,
 * one set of lines per locale. The accent word ("aprenden." / "learn.")
 * keeps the same accent2 treatment in both languages.
 */
const LINES_BY_LOCALE: Record<Locale, readonly (readonly ManifestoWord[])[]> = {
  es: [
    [{ text: "La" }, { text: "mayoría" }, { text: "entrega" }, { text: "páginas." }],
    [
      { text: "Nosotros," },
      { text: "sistemas" },
      { text: "que" },
      { text: "aprenden", accent: true, suffix: "." },
    ],
    [
      { text: "La" },
      { text: "diferencia" },
      { text: "se" },
      { text: "compone" },
      { text: "a" },
      { text: "diario." },
    ],
  ],
  en: [
    [{ text: "Most" }, { text: "agencies" }, { text: "ship" }, { text: "pages." }],
    [
      { text: "We" },
      { text: "ship" },
      { text: "systems" },
      { text: "that" },
      { text: "learn", accent: true, suffix: "." },
    ],
    [{ text: "The" }, { text: "difference" }, { text: "compounds" }, { text: "daily." }],
  ],
};

const ANNOTATION_BY_LOCALE: Record<Locale, string> = {
  es: "// tesis",
  en: "// thesis",
};

/**
 * The thesis — now a pinned word-by-word scrub. The section is 250vh tall;
 * a sticky full-height inner frame holds the sentence while each word
 * brightens from dim txt2 to full white (accent2 for "learn") as the reader
 * scrolls. Everything resolves by 40% of the pin, then the finished
 * statement holds for the rest.
 *
 * Final colors live in the markup; GSAP only dims the start state inside a
 * reduced-motion guard, so reduced-motion and no-JS users see the finished
 * bright text (sticky is pure CSS — the section is simply tall, no pin JS).
 */
export function Manifesto() {
  const ref = useRef<HTMLElement>(null);
  const locale = useLocale();
  const lines = LINES_BY_LOCALE[locale];
  const { autoScroll } = useLenis();

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const words = gsap.utils.toArray<HTMLElement>("[data-w]", el);
        if (words.length === 0) return;

        // On first arrival, gently auto-play the reveal until the statement
        // has landed (~half the pin), then release. Any scroll input cancels
        // it instantly, so the reader is never trapped.
        ScrollTrigger.create({
          trigger: el,
          start: "top top",
          once: true,
          onEnter: () => {
            const top = el.getBoundingClientRect().top + window.scrollY;
            const range = el.offsetHeight - window.innerHeight;
            autoScroll(top + range * 0.5, 3.6);
          },
        });

        // Start state: dim. The accent word's inner span keeps its accent2
        // class (overriding the parent color tween), so its dimness comes
        // from the slightly higher opacity floor instead of a color shift.
        gsap.set(words, {
          color: DIM_COLOR,
          opacity: (_i: number, target: Element) =>
            target.hasAttribute("data-accent") ? DIM_ACCENT_OPACITY : DIM_OPACITY,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
          },
        });

        tl.to(
          words,
          {
            color: BRIGHT_COLOR,
            opacity: 1,
            ease: "none",
            duration: WORD_WINDOW,
            stagger: {
              each: (BRIGHTEN_PORTION * TIMELINE_DURATION) / words.length,
            },
          },
          0,
        );

        // Dead tween at t=1 stretches the timeline so the finished statement
        // holds for the back 60% of the scroll range.
        tl.set({}, {}, TIMELINE_DURATION);
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="story" className="relative min-h-[250vh] bg-bg0">
      {/* NB: no overflow on the section — it would break the sticky pin.
          The sticky frame below clips the shader itself. */}
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* colour field — the streaks glow through the near-black section */}
        <ShaderField className="absolute inset-0" intensity={2.4} />

        {/* legibility veil: darkest where the text sits (left), letting the
            colour breathe on the right; a soft top/bottom fade blends it with
            the neighbouring dark sections */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(11,11,13,0.88) 0%, rgba(11,11,13,0.5) 42%, rgba(11,11,13,0.04) 100%), linear-gradient(to bottom, #0b0b0d 0%, transparent 14%, transparent 86%, #0b0b0d 100%)",
          }}
        />

        <div className="px-gutter relative flex h-full items-center">
          <div>
            <p className="annotation">{ANNOTATION_BY_LOCALE[locale]}</p>

            {/* max-w in ch keeps the measure tight without text-wrap:balance,
                which cannot balance across split word spans */}
            <h2 className="text-h2 mt-12 max-w-[26ch] font-bold text-txt0">
            {lines.map((line, lineIndex) => (
              <span key={lineIndex} className={lineIndex > 0 ? "mt-3 block" : "block"}>
                {line.map((word, wordIndex) => (
                  <span key={wordIndex}>
                    <span
                      data-w
                      data-accent={word.accent ? "" : undefined}
                      className="inline-block"
                    >
                      {word.accent ? (
                        <>
                          <span className="text-accent2">{word.text}</span>
                          {word.suffix}
                        </>
                      ) : (
                        `${word.text}${word.suffix ?? ""}`
                      )}
                    </span>
                    {wordIndex < line.length - 1 ? " " : ""}
                  </span>
                ))}
              </span>
            ))}
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
