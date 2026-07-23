"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import type { LucideIcon } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { GlowCard } from "@/components/ui/GlowCard";
import { SceneBrand } from "./scenes/SceneBrand";
import { SceneGeo } from "./scenes/SceneGeo";
import { SceneSeo } from "./scenes/SceneSeo";

type Axis = {
  name: string;
  tagline: string;
  body: string;
  subs: readonly string[];
};

type ServiceCardsProps = {
  axes: readonly Axis[];
  icons: readonly LucideIcon[];
  colors: readonly string[];
};

const CARD_SCENES: readonly ReactNode[] = [
  <SceneBrand key="brand" />,
  <SceneGeo key="geo" />,
  <SceneSeo key="seo" />,
];

/**
 * Desktop view of the three pillars — all readable at once, no waiting for a
 * rotation. Built on GlowCard (the pointer-tracked conic border from
 * design-ideas/glowing_effect) and composed editorially: a ghost index
 * numeral carries the hierarchy by scale, hairlines do the dividing instead
 * of boxes, and each card's animated scene is pinned to the bottom so the
 * copy blocks align across the row. Cards deal in from a centred stack, then
 * settle into the grid; reduced motion just gets the grid.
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

        // stacked and fanned at the centre column…
        gsap.set(cards[0], {
          xPercent: 108,
          rotate: 6,
          scale: 0.9,
          autoAlpha: 0,
          transformOrigin: "bottom center",
        });
        gsap.set(cards[1], { yPercent: 9, scale: 0.94, autoAlpha: 0 });
        gsap.set(cards[2], {
          xPercent: -108,
          rotate: -6,
          scale: 0.9,
          autoAlpha: 0,
          transformOrigin: "bottom center",
        });

        // …then dealt out: middle first, the wings fan after
        gsap
          .timeline({
            scrollTrigger: { trigger: root, start: "top 75%", once: true },
          })
          .to(cards[1], {
            yPercent: 0,
            scale: 1,
            autoAlpha: 1,
            duration: 0.7,
            ease: "expo.out",
          })
          .to(
            [cards[0], cards[2]],
            {
              xPercent: 0,
              rotate: 0,
              scale: 1,
              autoAlpha: 1,
              duration: 0.95,
              ease: "expo.out",
              stagger: 0.08,
            },
            "-=0.45",
          );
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

                {/* deliverables as a dotted index, not another row of pills */}
                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1.5">
                  {axis.subs.map((sub) => (
                    <li
                      key={sub}
                      className="flex items-center gap-2 text-[0.8rem] text-ink1"
                    >
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <span className="min-w-0 truncate">{sub}</span>
                    </li>
                  ))}
                </ul>

                {/* the animated proof, pinned to the bottom so the copy above
                    stays aligned across the row */}
                <div className="mt-auto min-w-0 pt-7">
                  <div className="min-w-0 rounded-xl border border-line-dark bg-paper0 p-3">
                    {CARD_SCENES[i]}
                  </div>
                </div>
              </article>
            </GlowCard>
          </div>
        );
      })}
    </div>
  );
}
