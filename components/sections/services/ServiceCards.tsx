"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import type { LucideIcon } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { GlowCard } from "@/components/ui/GlowCard";

type Axis = {
  name: string;
  tagline: string;
  body: string;
};

type ServiceCardsProps = {
  axes: readonly Axis[];
  icons: readonly LucideIcon[];
  colors: readonly string[];
};

/* one illustration per pillar (optimised in scripts/make-service-images.mjs) —
   these replaced the animated scenes as each card's proof visual. */
const IMAGES = [
  "/services/brand.webp",
  "/services/software.webp",
  "/services/growth.webp",
] as const;

/* the display_cards fan (design-ideas/display_cards.txt): the three cards
   arrive as one skewed, desaturated deck stacked over the middle column, then
   straighten out into the grid. Offsets are expressed relative to the grid
   they will land in — ±(one column + the 24px gap) — plus the deck's own
   diagonal step, so the tween is a plain "return to zero". */
const SKEW = -8;
const GRID_GAP = 24;
const DECK_STEP_X = 26;
const DECK_STEP_Y = 22;

/**
 * Desktop view of the three pillars — all readable at once, no waiting for a
 * rotation. GlowCard (design-ideas/glowing_effect) supplies the pointer-tracked
 * border; hierarchy comes from a ghost index numeral and hairlines rather than
 * nested boxes, and each card's animated scene is pinned to the bottom so the
 * copy blocks align across the row. Reduced motion just gets the grid.
 */
export function ServiceCards({ axes, icons, colors }: ServiceCardsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root);
        if (cards.length < 3) return;

        // …the deck: stacked over the middle column, skewed and drained of
        // colour, each card stepping down-right off the one behind it
        cards.forEach((card, i) => {
          gsap.set(card, {
            xPercent: (1 - i) * 100,
            x: (1 - i) * GRID_GAP + i * DECK_STEP_X,
            y: i * DECK_STEP_Y,
            skewY: SKEW,
            scale: 0.94,
            filter: "grayscale(1)",
            zIndex: i,
            transformOrigin: "center center",
          });
        });

        // …then dealt out: the card on top of the deck leaves first
        gsap.to(cards, {
          xPercent: 0,
          x: 0,
          y: 0,
          skewY: 0,
          scale: 1,
          filter: "grayscale(0)",
          duration: 1.1,
          ease: "expo.out",
          stagger: { each: 0.13, from: "end" },
          scrollTrigger: { trigger: root, start: "top 75%", once: true },
          onComplete: () => gsap.set(cards, { clearProps: "filter,zIndex" }),
        });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className="grid grid-cols-3 gap-6">
      {axes.map((axis, i) => {
        const Icon = icons[i];
        const color = colors[i];
        const index = `0${i + 1}`;

        return (
          <div key={axis.name} data-card className="min-w-0">
            {/* the hover lift lives on an inner element: GSAP owns the
                transform of [data-card] for the deal-in, and the two would
                fight over it */}
            <div className="h-full transition-transform duration-500 ease-out hover:-translate-y-1.5">
              <GlowCard className="h-full">
                <article className="flex h-full min-w-0 flex-col p-7">
                  {/* index + icon: hierarchy by scale, not by another box */}
                  <header className="flex items-start justify-between">
                    <span
                      aria-hidden="true"
                      className="text-[3.25rem] font-bold leading-[0.8] tracking-[-0.04em]"
                      style={{ color: `${color}2e` }}
                    >
                      {index}
                    </span>
                    <span
                      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${color}1f`, color }}
                    >
                      <Icon className="h-5 w-5" strokeWidth={1.7} />
                    </span>
                  </header>

                  <h3 className="text-h3 mt-6 font-bold text-ink0">{axis.name}</h3>
                  <p className="mt-2 text-[0.95rem] font-semibold text-ink1">
                    {axis.tagline}
                  </p>

                  <span
                    aria-hidden="true"
                    className="mt-5 block h-px w-full bg-line-dark"
                  />

                  <p className="mt-5 text-[0.875rem] leading-relaxed text-ink2">
                    {axis.body}
                  </p>

                  {/* the illustration, pinned to the bottom so the copy above
                      stays aligned across the row */}
                  <div className="mt-auto min-w-0 pt-7">
                    <img
                      src={IMAGES[i]}
                      alt={`${axis.name} — CAMOS Digital`}
                      width={1040}
                      height={1040}
                      loading="lazy"
                      decoding="async"
                      className="block w-full rounded-xl border border-line-dark"
                    />
                  </div>
                </article>
              </GlowCard>
            </div>
          </div>
        );
      })}
    </div>
  );
}
