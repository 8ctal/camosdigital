"use client";

import type { BrandLogo } from "@/lib/brands";
import { useLocale } from "@/lib/i18n";

const COPY = {
  es: { label: "marcas que confían en nosotros" },
  en: { label: "brands that trust us" },
} as const;

type BrandMarqueeProps = {
  logos: readonly BrandLogo[];
};

/**
 * Infinite logo carousel — renders nothing until real client logos land in
 * public/brands/ (proof is never invented). The track holds two copies of
 * the row; the CSS marquee keyframe shifts -50% for a seamless loop and
 * the global reduced-motion rule freezes it into a static row.
 */
export function BrandMarquee({ logos }: BrandMarqueeProps) {
  const t = COPY[useLocale()];

  if (logos.length === 0) return null;

  const track = [...logos, ...logos];

  return (
    <section
      data-surface="light"
      aria-label={t.label}
      className="border-y border-line-dark bg-paper2 py-16"
    >
      <p className="eyebrow text-center">
        <span aria-hidden="true">[ </span>
        {t.label}
        <span aria-hidden="true"> ]</span>
      </p>

      <div className="relative mt-9 overflow-hidden">
        {/* edge fades so logos emerge from the paper instead of popping */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24"
          style={{
            background: "linear-gradient(to right, #ffffff, transparent)",
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24"
          style={{
            background: "linear-gradient(to left, #ffffff, transparent)",
          }}
          aria-hidden="true"
        />

        <div className="flex w-max items-center gap-20 [animation:marquee_35s_linear_infinite] px-10">
          {track.map((logo, i) => (
            <img
              key={`${logo.src}-${i}`}
              src={logo.src}
              alt={i < logos.length ? logo.name : ""}
              aria-hidden={i >= logos.length || undefined}
              height={56}
              loading="lazy"
              decoding="async"
              className="h-12 w-auto opacity-80 grayscale transition-[filter,opacity] duration-300 hover:opacity-100 hover:grayscale-0 md:h-14"
            />
          ))}
        </div>
      </div>
    </section>
  );
}
