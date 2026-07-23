"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Code2, Megaphone, Palette, type LucideIcon } from "lucide-react";
import { useFleeWaypoint } from "@/components/flee/FleeProvider";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useLocale } from "@/lib/i18n";
import { useLiteMode } from "@/lib/lite";
import { ServiceCards } from "./services/ServiceCards";
import { SceneBrand } from "./services/scenes/SceneBrand";
import { SceneGeo } from "./services/scenes/SceneGeo";
import { SceneSeo } from "./services/scenes/SceneSeo";

type Axis = {
  name: string;
  tagline: string;
  body: string;
  subs: readonly string[];
};

const ICONS: readonly LucideIcon[] = [Palette, Code2, Megaphone];
/* one hue per pillar — brand violet, software cyan, growth coral. Colour
   rides the icon chip and the progress rail so each axis reads distinctly
   as the stage rotates; all real text stays ink for contrast. */
const AXIS_COLORS = ["#523eed", "#0ea5b7", "#ec6a3c"] as const;
/* Scenes by axis. The AI-chat scene rides the software axis (it now sells
   chatbots) and the Google-#1 scene rides the growth axis (SEO/GEO) — the
   two animations the owner asked to bring back. */
const SCENES: readonly ReactNode[] = [
  <SceneBrand key="brand" />,
  <SceneGeo key="geo" />,
  <SceneSeo key="seo" />,
];

const COPY = {
  es: {
    label: "servicios",
    heading: "Un solo sistema, tres movimientos.",
    body: "Diseñamos la marca, construimos el software a medida y lo hacemos crecer con marketing. Puedes tomar uno o los tres — pero trabajan mejor juntos.",
    axes: [
      {
        name: "Diseña la marca",
        tagline: "Identidad que se reconoce en dos segundos.",
        body: "Naming, identidad visual y un sistema completo para que tu marca se vea igual de sólida en la web, en redes y en impreso.",
        subs: ["naming", "identidad visual", "sistema de marca", "manual"],
      },
      {
        name: "Crea el software",
        tagline: "Web, apps y automatizaciones a tu medida.",
        body: "Sitios y tiendas que venden, apps móviles, chatbots y automatizaciones. Producto digital hecho para tu operación, no plantillas.",
        subs: ["sitios web", "e-commerce", "apps móviles", "chatbots", "automatizaciones"],
      },
      {
        name: "Hazla crecer",
        tagline: "Que te encuentren, te citen y te elijan.",
        body: "SEO y GEO para aparecer en Google y en las IA, campañas en Meta y automatización con datos que mejora los números mes a mes.",
        subs: ["seo", "geo", "campañas · meta ads", "contenido", "automatización"],
      },
    ] as readonly Axis[],
    annotation: "// las animaciones rotan solas — toca un frente para fijarlo",
  },
  en: {
    label: "services",
    heading: "One system, three moves.",
    body: "We design the brand, build the custom software and grow it with marketing. Take one or all three — but they work better together.",
    axes: [
      {
        name: "Design the brand",
        tagline: "An identity people recognise in two seconds.",
        body: "Naming, visual identity and a complete system so your brand looks just as solid on the web, on social and in print.",
        subs: ["naming", "visual identity", "brand system", "guidelines"],
      },
      {
        name: "Build the software",
        tagline: "Web, apps and automations, made to measure.",
        body: "Sites and stores that sell, mobile apps, chatbots and automations. Digital product built for your operation, not templates.",
        subs: ["websites", "e-commerce", "mobile apps", "chatbots", "automations"],
      },
      {
        name: "Grow it",
        tagline: "Get found, get cited, get chosen.",
        body: "SEO and GEO to show up on Google and inside AI answers, Meta campaigns and data automation that moves the numbers month over month.",
        subs: ["seo", "geo", "campaigns · meta ads", "content", "automation"],
      },
    ] as readonly Axis[],
    annotation: "// the animations rotate on their own — tap a front to pin it",
  },
} as const;

const AUTO_MS = 7000;

/**
 * The whole offer in one section: three axes — brand, software, growth —
 * sharing a single body-height footprint while the animated scene on the
 * right rotates between them. One axis is expanded at a time on the left,
 * with a progress rail that hands off to the next; tapping pins it. All
 * three scenes stay mounted (so each fires its scroll-reveal exactly once as
 * the section enters), overlaid in one grid cell and cross-faded. Auto-
 * rotation runs only on screen, in a visible tab, outside reduced motion and
 * lite mode.
 */
export function ServicesShowcase() {
  const locale = useLocale();
  const t = COPY[locale];
  const { scrollTo } = useLenis();
  const lite = useLiteMode();

  const sectionRef = useRef<HTMLElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [active, setActive] = useState(0);

  useFleeWaypoint(sectionRef, {
    id: "svc-showcase",
    enter: { xf: 0.8, yf: 0.62, scale: 0.3, rotY: -0.22 },
    exit: { xf: 0.76, yf: 0.3, scale: 0.32, rotY: 0.14 },
  });

  useEffect(() => {
    const root = sectionRef.current;
    if (!root || lite) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // the rotating accordion is the mobile view; desktop shows static cards
    if (window.matchMedia("(min-width: 1024px)").matches) return;

    let raf = 0;
    let last = performance.now();
    let inView = false;
    progressRef.current = 0;

    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (inView && document.visibilityState === "visible") {
        progressRef.current += dt / AUTO_MS;
        if (progressRef.current >= 1) {
          progressRef.current = 0;
          setActive((a) => (a + 1) % t.axes.length);
        }
        if (barRef.current) {
          barRef.current.style.width = `${Math.min(progressRef.current, 1) * 100}%`;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        last = performance.now();
      },
      { threshold: 0.25 },
    );
    io.observe(root);
    raf = requestAnimationFrame(tick);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [t.axes.length, lite]);

  const select = (index: number) => {
    progressRef.current = 0;
    if (barRef.current) barRef.current.style.width = "0%";
    setActive(index);
  };

  return (
    <section
      ref={sectionRef}
      id="services"
      data-surface="light"
      className="section overflow-hidden bg-paper0"
    >
      {/* soft aura where Flee hovers on the right */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-12rem] top-[10%] h-[38rem] w-[38rem] rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgba(129, 137, 254, 0.16), transparent 65%)",
        }}
      />

      <Reveal className="section-inner">
        <div className="max-w-2xl max-sm:mx-auto max-sm:text-center">
          <SectionLabel>{t.label}</SectionLabel>
          <h2 data-reveal className="text-h2 mt-6 font-bold text-ink0">
            {t.heading}
          </h2>
          <p data-reveal className="mt-6 text-ink1">
            {t.body}
          </p>
        </div>

        {/* MOBILE — the rotating accordion + one cross-faded stage */}
        <div className="mt-14 lg:hidden">
          <div className="min-w-0">
            <ul className="divide-y divide-line-dark border-y border-line-dark">
              {t.axes.map((axis, i) => {
                const Icon = ICONS[i];
                const isActive = i === active;
                const color = AXIS_COLORS[i];
                return (
                  <li key={axis.name}>
                    <button
                      type="button"
                      onClick={() => select(i)}
                      aria-expanded={isActive}
                      className="group flex w-full cursor-pointer items-center gap-4 py-5 text-left"
                    >
                      <span
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors duration-300"
                        style={{
                          backgroundColor: isActive ? color : `${color}1f`,
                          color: isActive ? "#fff" : color,
                        }}
                      >
                        <Icon className="h-5 w-5" strokeWidth={1.7} />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-h3 font-bold transition-colors duration-200 ${
                            isActive ? "text-ink0" : "text-ink1 group-hover:text-ink0"
                          }`}
                        >
                          {axis.name}
                        </span>
                        <span className="mt-0.5 block text-[0.85rem] text-ink2">
                          {axis.tagline}
                        </span>
                      </span>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        isActive ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="max-w-md pb-4 pl-15 text-[0.9rem] leading-relaxed text-ink1">
                          {axis.body}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pb-4 pl-15">
                          {axis.subs.map((sub) => (
                            <span
                              key={sub}
                              className="rounded-full border border-line-dark bg-paper2 px-3 py-1 text-[0.6875rem] tracking-[0.06em] text-ink2"
                            >
                              {sub}
                            </span>
                          ))}
                        </div>
                        <div className="mb-5 ml-15 h-[2px] overflow-hidden rounded-full bg-line-dark">
                          {isActive ? (
                            <div
                              ref={barRef}
                              className="h-full rounded-full"
                              style={{ width: "0%", backgroundColor: color }}
                            />
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* grid-cols-[minmax(0,1fr)]: an implicit grid track sizes to the
              scene's min-content and would push ~20px past a 390px screen —
              cap the column (and each item) at the container instead */}
          <div className="relative mt-10 grid grid-cols-[minmax(0,1fr)]">
            {SCENES.map((scene, i) => {
              const isActive = i === active;
              return (
                <div
                  key={i}
                  aria-hidden={!isActive}
                  className={`col-start-1 row-start-1 mx-auto w-full min-w-0 max-w-[27rem] transition-opacity duration-500 ${
                    isActive ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                >
                  {scene}
                </div>
              );
            })}
          </div>

          <p className="annotation mt-8">{t.annotation}</p>
        </div>

        {/* DESKTOP — all three at once as cards, dealt in then gridded */}
        <div data-reveal className="mt-14 hidden lg:block">
          <ServiceCards axes={t.axes} icons={ICONS} colors={AXIS_COLORS} />
        </div>

        <div className="mt-12 flex flex-wrap items-center gap-6 max-lg:justify-center">
          <a
            href="#quote"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#quote", -80);
            }}
            className="btn-glow inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-accent px-6 text-[0.85rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
          >
            {locale === "es" ? "cotizar mi proyecto" : "get a quote"}
            <span aria-hidden="true">→</span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
