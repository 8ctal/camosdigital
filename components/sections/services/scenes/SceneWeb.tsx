"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/i18n";
import { SceneFrame } from "./SceneFrame";

const COPY = {
  es: {
    tag: "editor visual — camosdigital",
    tools: ["Hero", "Texto", "Galería", "CTA"],
    publish: "publicado ✓",
    caption: "// del lienzo a producción, sin plantillas",
    alt: "Página real del portafolio publicada desde el editor: Nexora, agencia de soluciones digitales",
  },
  en: {
    tag: "visual editor — camosdigital",
    tools: ["Hero", "Text", "Gallery", "CTA"],
    publish: "published ✓",
    caption: "// from canvas to production, no templates",
    alt: "Real portfolio page published from the editor: Nexora, a digital solutions agency",
  },
} as const;

const DASHED = "rgba(12, 12, 18, 0.28)";
const SOLID = "rgba(12, 12, 18, 0.1)";

/**
 * The web-design argument as a page-builder session: components from the
 * palette land on the canvas one by one — hero, text, gallery, CTA —
 * then the draft becomes the real published page. Markup ships the
 * finished state (real page + published badge) for reduced motion.
 */
export function SceneWeb() {
  const ref = useRef<HTMLDivElement>(null);
  const t = COPY[useLocale()];

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tools = gsap.utils.toArray<HTMLElement>("[data-tool]", el);
        const blocks = gsap.utils.toArray<HTMLElement>("[data-block]", el);
        const img = el.querySelector<HTMLElement>("[data-page]");
        const publish = el.querySelector<HTMLElement>("[data-publish]");
        if (!img || !publish || blocks.length === 0) return;

        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 3,
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "play pause resume pause",
          },
        });

        // rewind: empty dashed canvas, page hidden
        tl.set(img, { autoAlpha: 0 })
          .set(publish, { scale: 0 })
          .set(blocks, {
            autoAlpha: 0,
            y: -12,
            borderStyle: "dashed",
            borderColor: DASHED,
          });
        for (const block of blocks) {
          tl.set(block.querySelectorAll("[data-fill]"), { autoAlpha: 0 });
        }

        // each component drops from the palette onto the canvas
        blocks.forEach((block, i) => {
          const tool = tools[i];
          const fills = block.querySelectorAll("[data-fill]");
          if (tool) {
            tl.to(tool, {
              borderColor: "rgba(82, 62, 237, 0.55)",
              backgroundColor: "rgba(82, 62, 237, 0.08)",
              duration: 0.2,
            });
          }
          tl.to(
            block,
            { autoAlpha: 1, y: 0, duration: 0.45, ease: "back.out(1.6)" },
            "<",
          )
            .set(block, { borderStyle: "solid" }, ">-0.05")
            .to(block, { borderColor: SOLID, duration: 0.2 }, "<")
            .to(fills, { autoAlpha: 1, duration: 0.3, stagger: 0.05 }, "<");
          if (tool) {
            tl.to(tool, {
              borderColor: "rgba(12, 12, 18, 0.1)",
              backgroundColor: "rgba(255, 255, 255, 0)",
              duration: 0.25,
            });
          }
        });

        // the draft becomes the real page
        tl.to({}, { duration: 0.4 })
          .to(img, { autoAlpha: 1, duration: 0.8 })
          .to(publish, { scale: 1, duration: 0.4, ease: "back.out(2.5)" })
          .to({}, { duration: 2.4 });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <SceneFrame tag={t.tag}>
        {/* component palette */}
        <div className="flex flex-wrap gap-2 border-b border-line-dark bg-paper1/60 px-4 py-2.5">
          {t.tools.map((tool) => (
            <Badge
              key={tool}
              data-tool=""
              variant="outline"
              className="h-auto rounded-md border-line-dark bg-paper2 px-2 py-1 text-[0.7rem] font-normal tracking-[0.06em] text-ink1"
            >
              ⠿ {tool}
            </Badge>
          ))}
        </div>

        {/* canvas — blocks assemble, then the real page takes over */}
        <div className="relative m-4 aspect-[3/4] overflow-hidden rounded-lg border border-line-dark bg-paper0">
          <div className="flex h-full flex-col gap-3 p-3">
            {/* hero block */}
            <div
              data-block
              className="flex basis-2/5 flex-col justify-center gap-2 rounded-md border border-line-dark bg-paper2 p-3"
            >
              <div data-fill className="h-4 w-3/4 rounded bg-paper1" />
              <div data-fill className="h-4 w-1/2 rounded bg-paper1" />
              <div data-fill className="mt-1.5 h-6 w-24 rounded-full bg-accent/80" />
            </div>
            {/* text block */}
            <div
              data-block
              className="flex flex-col gap-1.5 rounded-md border border-line-dark bg-paper2 p-3"
            >
              <div data-fill className="h-2.5 w-full rounded bg-paper1" />
              <div data-fill className="h-2.5 w-5/6 rounded bg-paper1" />
            </div>
            {/* gallery block */}
            <div
              data-block
              className="grid basis-1/4 grid-cols-3 gap-2 rounded-md border border-line-dark bg-paper2 p-3"
            >
              <div data-fill className="rounded bg-paper1" />
              <div data-fill className="rounded bg-paper1" />
              <div data-fill className="rounded bg-paper1" />
            </div>
            {/* cta block */}
            <div
              data-block
              className="flex flex-1 items-center justify-center rounded-md border border-line-dark bg-paper2 p-3"
            >
              <div data-fill className="h-6 w-32 rounded-full bg-accent/80" />
            </div>
          </div>

          {/* the published page — real portfolio work */}
          <img
            data-page
            src="/portfolio/nexora-digital-solutions-landing.webp"
            alt={t.alt}
            width={900}
            height={1125}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-top"
          />
          <Badge
            data-publish
            className="absolute right-2.5 top-2.5 h-auto rounded-md border-transparent bg-accent px-2 py-1 text-[0.7rem] font-bold tracking-[0.06em] text-white shadow-sm"
          >
            {t.publish}
          </Badge>
        </div>

        <p className="annotation px-4 pb-4">{t.caption}</p>
      </SceneFrame>
    </div>
  );
}
