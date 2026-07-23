"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLocale } from "@/lib/i18n";
import { useLiteMode } from "@/lib/lite";
import { CaseStudyOverlay } from "./portfolio/CaseStudyOverlay";
import { CASE_STUDIES, TYPE_LABEL, type CaseStudy } from "./portfolio/caseStudies";

const COPY = {
  es: {
    label: "portafolio",
    heading: "Proyectos que hablan por nosotros.",
    body: "Dieciocho productos digitales — marcas, tiendas y plataformas — construidos con el mismo sistema que usaríamos para el tuyo. Abre cualquiera para ver cómo se resolvió.",
    hint: "// arrastra para girar · toca una pieza para abrirla",
    ariaLabel: "Galería 3D de proyectos — arrastra o usa las flechas para girar",
    open: "abrir",
  },
  en: {
    label: "work",
    heading: "Projects that speak for us.",
    body: "Eighteen digital products — brands, stores and platforms — built with the same system we'd use for yours. Open any of them to see how it was solved.",
    hint: "// drag to spin · tap a piece to open it",
    ariaLabel: "3D project gallery — drag or use arrow keys to rotate",
    open: "open",
  },
} as const;

const ANGLE_PER_ITEM = 360 / CASE_STUDIES.length;
const RADIUS = 790; // ring circumference comfortably seats 18 × 260px cards
const AUTO_SPEED = 0.03; // deg per frame while idle
const DRAG_SENSITIVITY = 0.22; // deg per px of pointer travel
const MIN_OPACITY = 0.25;
const CLICK_SLOP = 6; // px of travel still counted as a tap, not a drag

function opacityAt(itemAngle: number, rotation: number): number {
  const rel = (((itemAngle + rotation) % 360) + 360) % 360;
  const norm = rel > 180 ? 360 - rel : rel;
  return Math.max(MIN_OPACITY, 1 - norm / 180);
}

/**
 * The work ring (adapted from design-ideas/circular_gallery_3d.jsx):
 * a CSS-3D carousel of portfolio mockups, driven by drag + slow
 * autorotation instead of global scroll. Every card is a real button that
 * opens its dedicated case-study sheet; a drag never counts as a tap, and
 * keyboard focus spins the ring so the focused piece faces front. All frame
 * updates are imperative so React never re-renders mid-spin.
 */
export function Portfolio() {
  const locale = useLocale();
  const t = COPY[locale];

  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rotationRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const focusedRef = useRef(false);
  const lastXRef = useRef(0);
  const rafRef = useRef(0);

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const applyRotation = useCallback(() => {
    const ring = ringRef.current;
    if (!ring) return;
    ring.style.transform = `rotateY(${rotationRef.current}deg)`;
    itemRefs.current.forEach((el, i) => {
      if (!el) return;
      el.style.opacity = String(
        opacityAt(i * ANGLE_PER_ITEM, rotationRef.current),
      );
    });
  }, []);

  const lite = useLiteMode();

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    // the ring is display:none under reduced motion — never spin it; lite
    // mode keeps drag but drops the always-on autorotate rAF loop
    if (lite) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const tick = () => {
      if (!draggingRef.current && !focusedRef.current && openIndex === null) {
        rotationRef.current += AUTO_SPEED + velocityRef.current;
        velocityRef.current *= 0.95;
        if (Math.abs(velocityRef.current) < 0.001) velocityRef.current = 0;
      }
      applyRotation();
      rafRef.current = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(rafRef.current);
      if (entry.isIntersecting) rafRef.current = requestAnimationFrame(tick);
    });
    io.observe(stage);

    return () => {
      io.disconnect();
      cancelAnimationFrame(rafRef.current);
    };
  }, [applyRotation, lite, openIndex]);

  /* Drag runs on window listeners rather than pointer capture: capturing on
     the stage would retarget the click and the cards would never open. */
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    movedRef.current = false;
    lastXRef.current = e.clientX;
    velocityRef.current = 0;
    const startX = e.clientX;
    const stage = stageRef.current;
    if (stage) stage.style.cursor = "grabbing";

    const onMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = ev.clientX - lastXRef.current;
      lastXRef.current = ev.clientX;
      if (Math.abs(ev.clientX - startX) > CLICK_SLOP) movedRef.current = true;
      rotationRef.current += dx * DRAG_SENSITIVITY;
      velocityRef.current = dx * DRAG_SENSITIVITY;
      applyRotation();
    };

    const onUp = () => {
      draggingRef.current = false;
      if (stage) stage.style.cursor = "grab";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  };

  const spinTo = (index: number) => {
    rotationRef.current = -index * ANGLE_PER_ITEM;
    applyRotation();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    rotationRef.current +=
      e.key === "ArrowLeft" ? ANGLE_PER_ITEM : -ANGLE_PER_ITEM;
    applyRotation();
  };

  const open = (index: number) => {
    if (movedRef.current) return; // that was a drag, not a tap
    setOpenIndex(index);
  };

  const step = (delta: number) => {
    setOpenIndex((current) => {
      if (current === null) return current;
      const next =
        (current + delta + CASE_STUDIES.length) % CASE_STUDIES.length;
      spinTo(next);
      return next;
    });
  };

  const card = (item: CaseStudy, index: number) => (
    <button
      type="button"
      onClick={() => open(index)}
      onFocus={() => {
        focusedRef.current = true;
        spinTo(index);
      }}
      onBlur={() => {
        focusedRef.current = false;
      }}
      aria-label={`${t.open}: ${item.name} — ${TYPE_LABEL[item.type][locale]}`}
      className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-xl border border-line-dark bg-paper2 text-left shadow-[0_24px_48px_-24px_rgba(12,12,18,0.45)] transition-[border-color,box-shadow] duration-300 hover:border-accent hover:shadow-[0_28px_60px_-22px_rgba(82,62,237,0.45)]"
    >
      <img
        src={item.src}
        alt={`${item.name} — ${TYPE_LABEL[item.type][locale]}`}
        width={900}
        height={1200}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 h-full w-full object-cover object-top"
      />
      <span className="absolute bottom-0 left-0 flex w-full items-end justify-between gap-3 bg-gradient-to-t from-black/85 to-transparent p-4 pt-12 text-white">
        <span className="min-w-0">
          <span className="block truncate text-sm font-bold">{item.name}</span>
          <span className="mt-0.5 block truncate text-[0.6875rem] tracking-[0.08em] text-white/70">
            {TYPE_LABEL[item.type][locale]}
          </span>
        </span>
        <span
          aria-hidden="true"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 text-sm text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
          ↗
        </span>
      </span>
    </button>
  );

  return (
    <section
      id="work"
      data-surface="light"
      className="section overflow-hidden bg-paper1"
    >
      <div className="section-inner">
        <Reveal className="max-w-2xl max-sm:mx-auto max-sm:text-center">
          <SectionLabel>{t.label}</SectionLabel>
          <h2 data-reveal className="text-h2 mt-6 font-bold text-ink0">
            {t.heading}
          </h2>
          <p data-reveal className="mt-6 text-ink1">
            {t.body}
          </p>
        </Reveal>
      </div>

      {/* 3D ring — hidden under reduced motion */}
      <div className="motion-reduce:hidden">
        <div
          ref={stageRef}
          role="region"
          aria-label={t.ariaLabel}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onKeyDown={onKeyDown}
          className="relative mt-20 h-[320px] w-full cursor-grab touch-pan-y select-none [perspective:2000px] md:h-[400px]"
        >
          <div
            ref={ringRef}
            className="relative h-full w-full [transform-style:preserve-3d]"
          >
            {CASE_STUDIES.map((item, i) => (
              <div
                key={item.slug}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                className="absolute left-1/2 top-1/2 -ml-[100px] -mt-[133px] h-[266px] w-[200px] md:-ml-[130px] md:-mt-[170px] md:h-[340px] md:w-[260px]"
                style={{
                  transform: `rotateY(${i * ANGLE_PER_ITEM}deg) translateZ(${RADIUS}px)`,
                  opacity: opacityAt(i * ANGLE_PER_ITEM, 0),
                }}
              >
                {card(item, i)}
              </div>
            ))}
          </div>
        </div>
        <p className="annotation mt-10 text-center">{t.hint}</p>
      </div>

      {/* reduced-motion fallback — same work, static grid */}
      <div className="section-inner hidden motion-reduce:block">
        <ul className="mt-16 grid grid-cols-2 gap-5 md:grid-cols-3">
          {CASE_STUDIES.map((item, i) => (
            <li key={item.slug} className="relative aspect-[3/4]">
              {card(item, i)}
            </li>
          ))}
        </ul>
      </div>

      {openIndex !== null ? (
        <CaseStudyOverlay
          study={CASE_STUDIES[openIndex]}
          position={`${openIndex + 1} / ${CASE_STUDIES.length}`}
          onClose={() => setOpenIndex(null)}
          onPrev={() => step(-1)}
          onNext={() => step(1)}
        />
      ) : null}
    </section>
  );
}
