"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import {
  Check,
  Compass,
  FileText,
  PenTool,
  Repeat,
  Rocket,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLenis } from "@/components/providers/SmoothScroll";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { useLocale } from "@/lib/i18n";
import { CALENDLY_URL } from "@/lib/site";

type Phase = {
  when: string;
  name: string;
  detail: string;
  /** what lands in your hands at the end of the phase */
  deliverables: readonly string[];
};

const ICONS: readonly LucideIcon[] = [
  Compass,
  FileText,
  PenTool,
  Wrench,
  Rocket,
  Repeat,
];

/* a cool-to-warm ramp across the six phases — echoes the services' per-pillar
   colour so the whole page reads as one system. Applied to each phase's icon
   chip, number and rail node; the rail fill blends the full ramp. */
const PHASE_COLORS = [
  "#523eed", // violet
  "#3f6fe0", // blue
  "#0ea5b7", // cyan
  "#1aa06a", // green
  "#e0912f", // amber
  "#ec6a3c", // coral
] as const;

const COPY = {
  es: {
    label: "proceso",
    heading: "Seis fases. Sabes siempre en cuál estamos.",
    body: "Cada fase termina con algo en tus manos — no con una promesa. Este es el camino completo, desde la primera llamada hasta el mes doce.",
    delivers: "entregables",
    phases: [
      {
        when: "día 1",
        name: "Descubrimiento",
        detail:
          "Una llamada de 30 minutos: tu negocio, tus clientes, tus números y qué está frenando el crecimiento.",
        deliverables: ["diagnóstico", "objetivos", "alcance inicial"],
      },
      {
        when: "48 horas",
        name: "Propuesta y cotización",
        detail:
          "Te enviamos alcance cerrado, precio fijo y cronograma. Sin letra pequeña ni horas sorpresa.",
        deliverables: ["propuesta", "cotización", "cronograma"],
      },
      {
        when: "semanas 1–2",
        name: "Estrategia y diseño",
        detail:
          "Definimos arquitectura, mensaje y dirección visual. Ves el diseño antes de que exista una línea de código.",
        deliverables: ["mapa del sitio", "diseño de pantallas", "sistema visual"],
      },
      {
        when: "semanas 2–5",
        name: "Construcción",
        detail:
          "Desarrollo en ciclos cortos con un enlace de pruebas siempre activo. Cada semana ves avance real.",
        deliverables: ["entorno de pruebas", "demo semanal", "código propio"],
      },
      {
        when: "semana 6",
        name: "Lanzamiento",
        detail:
          "QA, velocidad, SEO técnico y analítica antes de salir. Te entregamos accesos y te enseñamos a usarlo.",
        deliverables: ["sitio en producción", "analítica", "capacitación"],
      },
      {
        when: "cada mes",
        name: "Crecimiento",
        detail:
          "El sistema aprende: datos, experimentos, contenido y automatizaciones que mejoran los números mes a mes.",
        deliverables: ["reporte mensual", "experimentos", "mejoras continuas"],
      },
    ] as readonly Phase[],
    quoteLink: "pedir mi cotización",
    annotation:
      "// tiempos típicos de un proyecto web; el alcance real se fija en la propuesta",
    cta: "agendar llamada de 30 min",
  },
  en: {
    label: "process",
    heading: "Six phases. You always know which one we're in.",
    body: "Every phase ends with something in your hands — not with a promise. This is the whole path, from the first call to month twelve.",
    delivers: "deliverables",
    phases: [
      {
        when: "day 1",
        name: "Discovery",
        detail:
          "A 30-minute call: your business, your customers, your numbers and what is holding growth back.",
        deliverables: ["diagnosis", "goals", "initial scope"],
      },
      {
        when: "48 hours",
        name: "Proposal and quote",
        detail:
          "You get closed scope, a fixed price and a schedule. No fine print, no surprise hours.",
        deliverables: ["proposal", "quote", "schedule"],
      },
      {
        when: "weeks 1–2",
        name: "Strategy and design",
        detail:
          "We settle architecture, message and visual direction. You see the design before a single line of code exists.",
        deliverables: ["sitemap", "screen design", "visual system"],
      },
      {
        when: "weeks 2–5",
        name: "Build",
        detail:
          "Development in short cycles with a staging link always live. Every week you see real progress.",
        deliverables: ["staging environment", "weekly demo", "code you own"],
      },
      {
        when: "week 6",
        name: "Launch",
        detail:
          "QA, speed, technical SEO and analytics before going out. You get the keys and the training to use them.",
        deliverables: ["production site", "analytics", "training"],
      },
      {
        when: "every month",
        name: "Growth",
        detail:
          "The system learns: data, experiments, content and automations that move the numbers month after month.",
        deliverables: ["monthly report", "experiments", "continuous improvement"],
      },
    ] as readonly Phase[],
    quoteLink: "request my quote",
    annotation:
      "// typical timings for a web project; real scope is fixed in the proposal",
    cta: "book a 30-min call",
  },
} as const;

/**
 * The method as a timeline: a rail that fills as you scroll, nodes that
 * light up when their phase arrives, and a card per phase carrying what you
 * actually receive. Phase 02 is the quote — the section hands off straight
 * into the quote builder below. Reduced motion gets the finished state.
 */
export function Process() {
  const t = COPY[useLocale()];
  const { scrollTo } = useLenis();
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const fill = root.querySelector<HTMLElement>("[data-rail-fill]");
        const list = root.querySelector<HTMLElement>("[data-rail-list]");
        if (fill && list) {
          gsap.fromTo(
            fill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: "none",
              scrollTrigger: {
                trigger: list,
                start: "top 62%",
                end: "bottom 78%",
                scrub: 0.4,
              },
            },
          );
        }

        // each node ignites in its own phase colour as it reaches reading height
        root.querySelectorAll<HTMLElement>("[data-node]").forEach((node) => {
          const phase = node.closest("li");
          if (!phase) return;
          const color = node.dataset.color ?? "var(--color-accent)";
          ScrollTrigger.create({
            trigger: phase,
            start: "top 72%",
            onEnter: () =>
              gsap.to(node, {
                backgroundColor: color,
                borderColor: color,
                scale: 1.15,
                duration: 0.4,
                ease: "back.out(2)",
              }),
            onLeaveBack: () =>
              gsap.to(node, {
                backgroundColor: "var(--color-paper1)",
                borderColor: "var(--color-line-dark-strong)",
                scale: 1,
                duration: 0.3,
              }),
          });
        });
      });
    },
    { scope: ref },
  );

  return (
    <section id="process" data-surface="light" className="section bg-paper1">
      <div className="section-inner" ref={ref}>
        <Reveal className="max-w-3xl max-sm:mx-auto max-sm:text-center">
          <SectionLabel>{t.label}</SectionLabel>
          <h2 data-reveal className="text-h2 mt-6 font-bold text-ink0">
            {t.heading}
          </h2>
          <p data-reveal className="mt-6 text-ink1">
            {t.body}
          </p>
        </Reveal>

        <ol data-rail-list className="relative mt-16 text-left">
          {/* the rail: a dim spine with an accent fill that tracks scroll */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-[7px] top-3 w-px bg-line-dark-strong"
          />
          <div
            aria-hidden="true"
            data-rail-fill
            className="absolute bottom-4 left-[7px] top-3 w-px origin-top"
            style={{
              background: `linear-gradient(to bottom, ${PHASE_COLORS.join(", ")})`,
            }}
          />

          {t.phases.map((phase, i) => {
            const Icon = ICONS[i];
            const color = PHASE_COLORS[i];
            return (
              <li key={phase.name} className="relative pb-10 pl-10 last:pb-0 sm:pl-14">
                <span
                  aria-hidden="true"
                  data-node
                  data-color={color}
                  className="absolute left-0 top-2.5 h-[15px] w-[15px] rounded-full border-2 border-line-dark-strong bg-paper1"
                />

                <Reveal>
                  <div
                    data-reveal
                    className="rounded-2xl border border-line-dark bg-paper2 p-6 shadow-[0_20px_50px_-38px_rgba(12,12,18,0.6)] sm:p-7"
                  >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      <span
                        className="inline-flex h-9 w-9 items-center justify-center rounded-lg"
                        style={{ backgroundColor: `${color}1f`, color }}
                      >
                        <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />
                      </span>
                      <span
                        className="annotation"
                        style={{ color }}
                      >{`0${i + 1}`}</span>
                      <h3 className="text-lg font-bold text-ink0">{phase.name}</h3>
                      <span className="ml-auto rounded-full border border-line-dark bg-paper0 px-3 py-1 text-[0.6875rem] tracking-[0.08em] text-ink2">
                        {phase.when}
                      </span>
                    </div>

                    <p className="mt-4 max-w-2xl text-[0.9rem] leading-relaxed text-ink1">
                      {phase.detail}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-dark pt-4">
                      <span className="annotation">{t.delivers}</span>
                      {phase.deliverables.map((d) => (
                        <span
                          key={d}
                          className="inline-flex items-center gap-1.5 text-[0.8rem] text-ink1"
                        >
                          <Check
                            className="h-3.5 w-3.5 text-accent"
                            strokeWidth={2.4}
                            aria-hidden="true"
                          />
                          {d}
                        </span>
                      ))}
                    </div>

                    {i === 1 ? (
                      <a
                        href="#quote"
                        onClick={(e) => {
                          e.preventDefault();
                          scrollTo("#quote", -80);
                        }}
                        className="mt-5 inline-flex cursor-pointer items-center gap-2 text-[0.85rem] font-semibold text-accent underline decoration-accent/30 underline-offset-4 transition-colors duration-200 hover:decoration-accent"
                      >
                        {t.quoteLink}
                        <span aria-hidden="true">→</span>
                      </a>
                    ) : null}
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>

        <Reveal className="mt-14 flex flex-wrap items-center gap-6 max-sm:justify-center">
          <Button
            data-reveal
            variant="solid"
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            {t.cta}
            <span aria-hidden="true">→</span>
          </Button>
          <p data-reveal className="annotation max-w-sm">
            {t.annotation}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
