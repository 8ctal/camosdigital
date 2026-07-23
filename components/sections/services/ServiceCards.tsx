"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import type { LucideIcon } from "lucide-react";
import { gsap } from "@/lib/gsap";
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
 * Desktop-only view of the three pillars: all of them at once as cards, so a
 * reader takes in the whole offer without waiting for a rotation. They "deal"
 * in from a centred stack (the display-cards intro) and settle into the grid;
 * reduced motion just shows the grid. Each card carries its own animated
 * scene above the copy.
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

        // start stacked and fanned at the centre column…
        gsap.set(cards[0], {
          xPercent: 108,
          rotate: 7,
          scale: 0.9,
          autoAlpha: 0,
          transformOrigin: "bottom center",
        });
        gsap.set(cards[1], { yPercent: 10, scale: 0.94, autoAlpha: 0 });
        gsap.set(cards[2], {
          xPercent: -108,
          rotate: -7,
          scale: 0.9,
          autoAlpha: 0,
          transformOrigin: "bottom center",
        });

        // …then deal out into the grid: middle first, sides fan after
        gsap
          .timeline({
            scrollTrigger: { trigger: root, start: "top 72%", once: true },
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
        return (
          <article
            key={axis.name}
            data-card
            className="flex flex-col overflow-hidden rounded-2xl border border-line-dark bg-paper2 shadow-[0_24px_60px_-42px_rgba(12,12,18,0.55)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_34px_70px_-40px_rgba(12,12,18,0.6)]"
          >
            {/* colour edge keys the card to its pillar */}
            <span
              aria-hidden="true"
              className="h-1 w-full shrink-0"
              style={{ backgroundColor: color }}
            />

            {/* the pillar's animated scene */}
            <div className="border-b border-line-dark bg-paper0 p-5">
              {CARD_SCENES[i]}
            </div>

            {/* copy — flex-1 keeps card heights even across the row */}
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center gap-3">
                <span
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${color}1f`, color }}
                >
                  <Icon className="h-5 w-5" strokeWidth={1.7} />
                </span>
                <h3 className="text-lg font-bold text-ink0">{axis.name}</h3>
              </div>

              <p className="mt-3 text-[0.9rem] font-semibold text-ink1">
                {axis.tagline}
              </p>
              <p className="mt-2 flex-1 text-[0.875rem] leading-relaxed text-ink2">
                {axis.body}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {axis.subs.map((sub) => (
                  <span
                    key={sub}
                    className="rounded-full border border-line-dark bg-paper0 px-3 py-1 text-[0.6875rem] tracking-[0.06em] text-ink2"
                  >
                    {sub}
                  </span>
                ))}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
