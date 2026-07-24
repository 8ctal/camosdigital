"use client";

import { useRef, useState } from "react";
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
import { Timeline, type TimelineStatus } from "@/components/ui/Timeline";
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
   colour so the whole page reads as one system. Each phase's node, connector
   and numeral take its own hue as the reader arrives. */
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
 * The method as a timeline (components/ui/Timeline): a rail whose segments
 * fill in each phase's colour as the reader travels down it — the phase at
 * reading height is `active`, everything above it `completed`. Phase 02 is the
 * quote, so it hands off straight into the quote builder below.
 *
 * `reached` starts past the end, which is the finished state: reduced motion
 * and no-JS get the whole rail lit. The motion branch resets it before paint.
 */
export function Process() {
  const t = COPY[useLocale()];
  const { scrollTo } = useLenis();
  const ref = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(t.phases.length);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        setReached(-1);

        const items = Array.from(root.querySelectorAll<HTMLElement>("ol > li"));
        const triggers = items.map((item, i) =>
          ScrollTrigger.create({
            trigger: item,
            start: "top 72%",
            onEnter: () => setReached((r) => Math.max(r, i)),
            onLeaveBack: () => setReached((r) => Math.min(r, i - 1)),
          }),
        );

        return () => triggers.forEach((trigger) => trigger.kill());
      });
    },
    { scope: ref },
  );

  const steps = t.phases.map((phase, i) => {
    const Icon = ICONS[i];
    const status: TimelineStatus =
      i < reached ? "completed" : i === reached ? "active" : "pending";

    return {
      id: phase.name,
      title: phase.name,
      description: phase.detail,
      meta: phase.when,
      color: PHASE_COLORS[i],
      status,
      icon: <Icon className="h-[18px] w-[18px]" strokeWidth={1.8} />,
      content: (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-dark pt-4">
            <span className="annotation">{t.delivers}</span>
            {phase.deliverables.map((d) => (
              <span
                key={d}
                className="inline-flex items-center gap-1.5 text-[0.8rem] text-ink1"
              >
                <Check
                  className="h-3.5 w-3.5"
                  style={{ color: PHASE_COLORS[i] }}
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
        </>
      ),
    };
  });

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

        <Timeline steps={steps} numbered className="mt-16" />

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
