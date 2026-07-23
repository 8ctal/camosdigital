"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Card } from "@/components/ui/card";
import { Counter } from "@/components/ui/Counter";
import { useLocale } from "@/lib/i18n";
import { SceneFrame } from "./SceneFrame";

const COPY = {
  es: {
    tag: "panel.camos — 03:12 a. m.",
    kpis: [
      { label: "sesiones", value: 12480, suffix: "" },
      { label: "conversión", value: 4.8, suffix: "%", decimals: 1 },
      { label: "roas", value: 5.3, suffix: "×", decimals: 1 },
    ],
    log: [
      "03:12 agente: presupuesto reasignado → mejor campaña",
      "03:14 test a/b #7: variante b gana (+18%)",
      "03:15 informe listo → tu bandeja de entrada",
    ],
    caption: "// simulación de panel — el sistema no duerme",
  },
  en: {
    tag: "panel.camos — 03:12 a.m.",
    kpis: [
      { label: "sessions", value: 12480, suffix: "" },
      { label: "conversion", value: 4.8, suffix: "%", decimals: 1 },
      { label: "roas", value: 5.3, suffix: "×", decimals: 1 },
    ],
    log: [
      "03:12 agent: budget reallocated → best campaign",
      "03:14 a/b test #7: variant b wins (+18%)",
      "03:15 report ready → your inbox",
    ],
    caption: "// dashboard simulation — the system doesn't sleep",
  },
} as const;

/* One rising line with honest dips — growth that compounds, not a hockey
   stick fantasy. viewBox 0 0 320 110. */
const CHART_PATH =
  "M8 96 L48 88 L88 92 L128 74 L168 62 L208 68 L248 42 L288 30 L312 22";

/**
 * The growth argument, acted out: a night-shift dashboard — counters
 * climb, the chart draws itself upward, and the agent log ticks through
 * what the system did at 3 a.m. while the owner slept. Labeled as a
 * simulation: it demonstrates the working style, it is not client proof.
 */
export function SceneGrowth() {
  const ref = useRef<HTMLDivElement>(null);
  const t = COPY[useLocale()];

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const line = el.querySelector<SVGPathElement>("[data-line]");
        const area = el.querySelector<SVGPathElement>("[data-area]");
        const dot = el.querySelector<SVGCircleElement>("[data-dot]");
        const logs = gsap.utils.toArray<HTMLElement>("[data-log]", el);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "restart none none none",
          },
        });

        if (line) {
          const length = line.getTotalLength();
          tl.fromTo(
            line,
            { strokeDasharray: length, strokeDashoffset: length },
            { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" },
          );
        }
        if (area) {
          tl.from(area, { autoAlpha: 0, duration: 0.8 }, "-=0.6");
        }
        if (dot) {
          tl.from(
            dot,
            { scale: 0, transformOrigin: "50% 50%", duration: 0.35, ease: "back.out(2.5)" },
            "-=0.3",
          );
        }
        tl.from(logs, {
          autoAlpha: 0,
          x: -10,
          duration: 0.45,
          stagger: 0.35,
          ease: "expo.out",
        });

        // the live dot keeps breathing after the draw
        if (dot) {
          gsap.to(dot, {
            opacity: 0.35,
            duration: 0.9,
            yoyo: true,
            repeat: -1,
            ease: "sine.inOut",
            delay: 3,
          });
        }
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <SceneFrame tag={t.tag}>
        <div className="space-y-4 p-5">
          {/* KPI tiles */}
          <div className="grid grid-cols-3 gap-3">
            {t.kpis.map((kpi) => (
              <Card
                key={kpi.label}
                size="sm"
                className="gap-1 rounded-lg bg-paper0 py-3 shadow-none ring-line-dark"
              >
                <p className="px-3 text-[0.6rem] uppercase tracking-[0.18em] text-ink2">
                  {kpi.label}
                </p>
                <p className="px-3 text-base font-bold text-ink0">
                  <Counter
                    value={kpi.value}
                    decimals={"decimals" in kpi ? kpi.decimals : 0}
                    suffix={kpi.suffix}
                  />
                </p>
              </Card>
            ))}
          </div>

          {/* the compounding line */}
          <div className="rounded-lg border border-line-dark bg-paper0 p-3">
            <svg viewBox="0 0 320 110" className="w-full" aria-hidden="true">
              <defs>
                <linearGradient id="growth-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#523eed" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#523eed" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[32, 60, 88].map((y) => (
                <line
                  key={y}
                  x1="8"
                  y1={y}
                  x2="312"
                  y2={y}
                  stroke="rgba(12,12,18,0.08)"
                  strokeWidth="1"
                />
              ))}
              <path
                data-area
                d={`${CHART_PATH} L312 104 L8 104 Z`}
                fill="url(#growth-fill)"
              />
              <path
                data-line
                d={CHART_PATH}
                fill="none"
                stroke="#523eed"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle data-dot cx="312" cy="22" r="4" fill="#523eed" />
            </svg>
          </div>

          {/* agent night-shift log */}
          <ul className="space-y-1.5">
            {t.log.map((entry) => (
              <li
                key={entry}
                data-log=""
                className="truncate text-[0.7rem] tracking-[0.04em] text-ink1"
              >
                <span className="text-accent">▸</span> {entry}
              </li>
            ))}
          </ul>

          <p className="annotation">{t.caption}</p>
        </div>
      </SceneFrame>
    </div>
  );
}
