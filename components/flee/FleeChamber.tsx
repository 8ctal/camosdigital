"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { GLASSES_EVENT } from "./FleeModel";
import { useFlee } from "./FleeProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLocale } from "@/lib/i18n";

const COPY = {
  es: {
    label: "inteligencia residente",
    heading: "Este es Flee.",
    body: "Nació de nuestro cursor. Observa, aprende y te guía por lo que construimos. No habla — el movimiento es su idioma.",
    specimen: "// espécimen: flee-001",
    status: "estado: despierto",
    form: "forma: v1 — en vivo",
    watching: "está mirando tu cursor",
    poke: "// tócalo",
    pokeAria: "Tocar a Flee — se le caen las gafas",
    posterAlt:
      "Flee — la inteligencia residente de CAMOS, un cursor viviente con gafas de sol negras y una sonrisa",
  },
  en: {
    label: "resident intelligence",
    heading: "This is Flee.",
    body: "Born from our cursor. He watches, learns and guides you through what we build. He never speaks — movement is his language.",
    specimen: "// specimen: flee-001",
    status: "status: awake",
    form: "form: v1 — live",
    watching: "he's watching your cursor",
    poke: "// poke him",
    pokeAria: "Poke Flee — his glasses fall off",
    posterAlt:
      "Flee — the CAMOS resident intelligence, a living cursor with black sunglasses and a grin",
  },
} as const;

/**
 * The prominent position reserved for Flee. When this chamber scrolls into
 * view, the little cursor-being that has accompanied the whole page glides
 * in, grows, and takes his place.
 */
export function FleeChamber() {
  const { setChamberEl } = useFlee();
  const anchorRef = useRef<HTMLDivElement>(null);
  const t = COPY[useLocale()];

  useEffect(() => {
    setChamberEl(anchorRef.current);
    return () => setChamberEl(null);
  }, [setChamberEl]);

  return (
    <section id="flee" className="section bg-bg1">
      <div className="section-inner">
        <Reveal>
          <SectionLabel>{t.label}</SectionLabel>
          <h2 data-reveal className="text-h2 mt-7 font-bold text-txt0">
            {t.heading}
          </h2>
          <p data-reveal className="mt-7 max-w-xl text-txt1">
            {t.body}
          </p>
        </Reveal>

        <Reveal className="mt-16">
          <div
            ref={anchorRef}
            data-reveal
            className="relative h-[54vh] min-h-[400px] overflow-hidden rounded-3xl border border-line bg-bg0"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)",
              backgroundSize: "28px 28px",
            }}
          >
            {/* poke target — the whole chamber floor; his glasses drop */}
            <button
              type="button"
              aria-label={t.pokeAria}
              onClick={() => window.dispatchEvent(new Event(GLASSES_EVENT))}
              className="absolute inset-0 z-10 cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-accent2"
            >
              <span className="annotation absolute bottom-4 left-1/2 -translate-x-1/2 animate-pulse motion-reduce:hidden">
                {t.poke}
              </span>
            </button>
            {/* faint heart of the chamber */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{
                background:
                  "radial-gradient(circle, rgba(82,62,237,0.10) 0%, transparent 62%)",
              }}
              aria-hidden="true"
            />

            {/* chamber telemetry */}
            <span className="annotation absolute left-5 top-4">
              {t.specimen}
            </span>
            <span className="annotation absolute right-5 top-4 text-accent2/70">
              {t.status}
            </span>
            <span className="annotation absolute bottom-4 left-5">
              {t.form}
            </span>
            <span className="annotation absolute bottom-4 right-5 hidden sm:block">
              {t.watching}
            </span>

            {/* reduced motion: Flee rests here, statically (CSS-gated — no
                hydration divergence) */}
            <div className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 motion-reduce:block">
              <Image
                src="/models/flee-poster.png"
                alt={t.posterAlt}
                width={220}
                height={220}
                className="[filter:drop-shadow(0_0_20px_rgba(82,62,237,0.35))]"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
