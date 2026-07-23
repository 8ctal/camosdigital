"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";

const LETTERS = ["C", "A", "M", "O", "S"] as const;

/** chromatic fringe: max horizontal text-shadow offset at full scatter */
const FRINGE_MAX_PX = 14;
const FRINGE_MAX_ALPHA = 0.55;
/** vertical scatter — letters alternate above/below the baseline */
const SCATTER_Y_PX = 46;
const SCATTER_BLUR_PX = 18;
/** horizontal scatter per letter, in em of the rendered wordmark */
const SCATTER_X_EM = 0.9;
/** letters finish converging at 65% of the pin… */
const ASSEMBLE_END = 0.65;
/** …then the subline is fully up by 80%; the rest holds */
const SUBLINE_END = 0.8;

const COPY = {
  es: {
    eyebrow: "// firma",
    subline: "Inteligencia digital, construida aquí.",
  },
  en: {
    eyebrow: "// signature",
    subline: "Digital intelligence, built here.",
  },
} as const;

/** accent + accent2 fringes, fading out as the offset collapses to 0 */
function fringeShadow(offset: number): string {
  const alpha = FRINGE_MAX_ALPHA * (offset / FRINGE_MAX_PX);
  return `${-offset}px 0 0 rgba(82,62,237,${alpha}), ${offset}px 0 0 rgba(129,137,254,${alpha})`;
}

/**
 * The finale before the CTA: the CAMOS wordmark assembles out of scattered,
 * blurred, chromatically-fringed letters as the reader scrolls through a
 * pinned frame. The assembled state lives in the markup — reduced-motion
 * and no-JS readers see the finished signature; GSAP only scatters it
 * inside the no-preference guard. Flee stays parked (no waypoint).
 */
export function CamosAssembly() {
  const ref = useRef<HTMLElement>(null);
  const t = COPY[useLocale()];

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const letters = gsap.utils.toArray<HTMLElement>("[data-letter]", el);
        const subline = el.querySelector<HTMLElement>("[data-subline]");
        const first = letters[0];
        if (!first || !subline) return;

        // scatter distance measured in rendered em so it tracks the clamp()
        const em = parseFloat(window.getComputedStyle(first).fontSize);

        gsap.set(letters, {
          x: (i: number) => (i - 2) * SCATTER_X_EM * em,
          y: (i: number) => (i % 2 === 0 ? -SCATTER_Y_PX : SCATTER_Y_PX),
          opacity: 0,
          filter: `blur(${SCATTER_BLUR_PX}px)`,
          textShadow: fringeShadow(FRINGE_MAX_PX),
        });
        gsap.set(subline, { opacity: 0, y: 26 });

        // one proxy drives both fringes so they collapse in lockstep
        const fringe = { offset: FRINGE_MAX_PX };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.5,
          },
        });

        tl.to(
          letters,
          {
            x: 0,
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: ASSEMBLE_END,
            ease: "power2.out",
          },
          0,
        );

        tl.to(
          fringe,
          {
            offset: 0,
            duration: ASSEMBLE_END,
            ease: "power2.out",
            onUpdate: () => {
              const shadow = fringeShadow(fringe.offset);
              for (const letter of letters) letter.style.textShadow = shadow;
            },
          },
          0,
        );

        tl.to(
          subline,
          {
            opacity: 1,
            y: 0,
            duration: SUBLINE_END - ASSEMBLE_END,
            ease: "none",
          },
          ASSEMBLE_END,
        );

        // dead tween at t=1 stretches the timeline — the assembled
        // signature holds for the back 20% of the pin
        tl.set({}, {}, 1);
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id="camos" className="relative min-h-[220vh] bg-bg0">
      {/* overflow-hidden on the sticky frame (NOT the section — that breaks the
          pin) clips the horizontal letter-scatter so it never widens the page
          on narrow phones */}
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-[var(--spacing-gutter)]">
        <p className="annotation">{t.eyebrow}</p>

        <h2
          className="mt-8 font-bold text-txt0"
          style={{
            fontSize: "clamp(3rem, 9vw, 6rem)",
            letterSpacing: "normal",
            lineHeight: 1,
          }}
          aria-label="CAMOS"
        >
          {LETTERS.map((letter, i) => (
            <span
              key={i}
              data-letter
              aria-hidden="true"
              className="inline-block"
            >
              {letter}
            </span>
          ))}
        </h2>

        <p data-subline className="annotation mt-8 text-center text-txt1!">
          {t.subline}
        </p>
      </div>
    </section>
  );
}
