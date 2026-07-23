"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";

const COPY = {
  es: {
    board: "mesa de marca — aurelia madrid",
    voice: "voz: elegante, directa",
    typeLabel: "tipografía",
    paletteLabel: "paleta",
    markLabel: "monograma",
    alt: "Aplicación real de la marca: e-commerce de Aurelia, moda de lujo en Madrid",
  },
  en: {
    board: "brand board — aurelia madrid",
    voice: "voice: elegant, direct",
    typeLabel: "typography",
    paletteLabel: "palette",
    markLabel: "monogram",
    alt: "The brand applied for real: Aurelia's luxury fashion e-commerce",
  },
} as const;

const SWATCHES = ["#101014", "#b08d57", "#f2ede4", "#8a2b3f"] as const;

/**
 * The brand argument, acted out: an identity board assembles itself —
 * wordmark, palette, type, a monogram drawing its own stroke — and lands
 * on the brand applied to a real storefront. Plays once per viewport
 * entry; the assembled board is the markup state.
 */
export function SceneBrand() {
  const ref = useRef<HTMLDivElement>(null);
  const t = COPY[useLocale()];

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const pieces = gsap.utils.toArray<HTMLElement>("[data-piece]", el);
        const swatches = gsap.utils.toArray<HTMLElement>("[data-swatch]", el);
        const mark = el.querySelector<SVGPathElement>("[data-mark]");

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "restart none none none",
          },
        });

        tl.from(pieces, {
          y: 26,
          autoAlpha: 0,
          rotation: (i) => (i % 2 === 0 ? -3 : 3),
          duration: 0.8,
          stagger: 0.16,
          ease: "expo.out",
        }).from(
          swatches,
          {
            scale: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: "back.out(2)",
          },
          "-=0.5",
        );

        if (mark) {
          const length = mark.getTotalLength();
          tl.fromTo(
            mark,
            { strokeDasharray: length, strokeDashoffset: length },
            { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut" },
            "-=0.4",
          );
        }
      });
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className="relative rounded-xl border border-line-dark bg-paper2 p-5 shadow-[0_1px_2px_rgba(12,12,18,0.06),0_32px_64px_-32px_rgba(12,12,18,0.4)]"
    >
      <p className="annotation">{t.board}</p>

      <div className="mt-4 grid grid-cols-2 gap-4">
        {/* wordmark */}
        <div
          data-piece
          className="col-span-2 rounded-lg border border-line-dark bg-paper0 px-5 py-6 text-center"
        >
          <p className="text-2xl font-bold tracking-[0.35em] text-ink0">
            AURELIA
          </p>
          <p className="mt-1.5 text-[0.65rem] tracking-[0.4em] text-ink2">
            MADRID
          </p>
        </div>

        {/* palette */}
        <div
          data-piece
          className="rounded-lg border border-line-dark bg-paper2 p-4"
        >
          <p className="text-[0.65rem] tracking-[0.22em] text-ink2 uppercase">
            {t.paletteLabel}
          </p>
          <div className="mt-3 flex gap-2">
            {SWATCHES.map((hex) => (
              <span
                key={hex}
                data-swatch=""
                className="h-8 w-8 rounded-full border border-line-dark"
                style={{ backgroundColor: hex }}
                title={hex}
              />
            ))}
          </div>
        </div>

        {/* type specimen */}
        <div
          data-piece
          className="rounded-lg border border-line-dark bg-paper2 p-4"
        >
          <p className="text-[0.65rem] tracking-[0.22em] text-ink2 uppercase">
            {t.typeLabel}
          </p>
          <p className="mt-1 text-3xl font-bold text-ink0">
            Aa
            <span className="ml-2 align-middle text-xs font-normal text-ink2">
              400 / 700
            </span>
          </p>
        </div>

        {/* monogram draws itself */}
        <div
          data-piece
          className="flex items-center justify-between rounded-lg border border-line-dark bg-paper0 p-4"
        >
          <div>
            <p className="text-[0.65rem] tracking-[0.22em] text-ink2 uppercase">
              {t.markLabel}
            </p>
            <p className="mt-1 text-[0.7rem] text-ink1">{t.voice}</p>
          </div>
          <svg viewBox="0 0 48 48" className="h-12 w-12" aria-hidden="true">
            <path
              data-mark
              d="M24 4 A20 20 0 1 1 23.99 4 M15 34 L24 14 L33 34 M18.5 27 H29.5"
              fill="none"
              stroke="#b08d57"
              strokeWidth="1.6"
            />
          </svg>
        </div>

        {/* the brand living on a real storefront */}
        <figure
          data-piece
          className="overflow-hidden rounded-lg border border-line-dark"
        >
          <img
            src="/portfolio/aurelia-fashion-ecommerce.webp"
            alt={t.alt}
            width={900}
            height={1200}
            loading="lazy"
            decoding="async"
            className="aspect-[4/3] w-full object-cover object-top"
          />
        </figure>
      </div>
    </div>
  );
}
