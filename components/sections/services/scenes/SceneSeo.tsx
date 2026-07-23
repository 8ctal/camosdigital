"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/i18n";
import { SceneFrame } from "./SceneFrame";

const COPY = {
  es: {
    tag: "google.com/search",
    query: "agencia de diseño web bogotá",
    results: [
      {
        host: "camosdigital.com",
        title: "CAMOS Digital — Construimos inteligencia digital",
        ours: true,
      },
      {
        host: "directorio-agencias.co",
        title: "Las 10 mejores agencias de diseño web",
        ours: false,
      },
      {
        host: "plantillas-web.com",
        title: "Plantillas listas en 24 horas",
        ours: false,
      },
    ],
    badge: "#1",
    caption: "// resultado: tu negocio primero",
    posterAlt: "Logo de Google con la palabra SEO",
  },
  en: {
    tag: "google.com/search",
    query: "web design agency bogotá",
    results: [
      {
        host: "camosdigital.com",
        title: "CAMOS Digital — We build digital intelligence",
        ours: true,
      },
      {
        host: "agency-directory.co",
        title: "Top 10 web design agencies",
        ours: false,
      },
      {
        host: "cheap-templates.com",
        title: "Templates ready in 24 hours",
        ours: false,
      },
    ],
    badge: "#1",
    caption: "// outcome: your business first",
    posterAlt: "Google logo with the word SEO",
  },
} as const;

/** Magnifying glass that sweeps the word SEO into view. */
function Lupa({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle
        cx="10"
        cy="10"
        r="6.5"
        fill="rgba(82, 62, 237, 0.08)"
        stroke="#523eed"
        strokeWidth="2"
      />
      <line
        x1="15"
        y1="15"
        x2="21"
        y2="21"
        stroke="#523eed"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Official multicolour Google "G" — reads instantly, unlike the GLB blob. */
function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/**
 * The SEO scene, distilled to one act: the multicolour Google mark tilts in
 * 3D beside the word SEO — revealed by a sweeping magnifying glass — then
 * the search gets typed and the brand lands directly at #1. Markup ships
 * the finished state.
 */
export function SceneSeo() {
  const ref = useRef<HTMLDivElement>(null);
  const t = COPY[useLocale()];

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const word = el.querySelector<HTMLElement>("[data-seo-word]");
        const lupa = el.querySelector<HTMLElement>("[data-lupa]");
        const queryEl = el.querySelector<HTMLElement>("[data-query]");
        const pill = el.querySelector<HTMLElement>("[data-pill]");
        const rows = gsap.utils.toArray<HTMLElement>("[data-row]", el);
        const badge = el.querySelector<HTMLElement>("[data-badge]");
        if (!word || !lupa || !queryEl || !pill || !badge) return;

        const typing = { n: 0 };
        const wordWidth = () => word.offsetWidth;

        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 2.6,
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "play pause resume pause",
          },
        });

        // rewind the finished markup state
        tl.set(word, { clipPath: "inset(0 100% 0 0)" })
          .set(lupa, { x: -10, autoAlpha: 0, scale: 0.9 })
          .set(rows, { autoAlpha: 0, y: 10 })
          .set(badge, { scale: 0 })
          .set(typing, { n: 0 })
          // the lens sweeps and SEO comes into focus
          .to(lupa, { autoAlpha: 1, scale: 1, duration: 0.3 })
          .to(lupa, {
            x: () => wordWidth() + 6,
            duration: 1.1,
            ease: "power2.inOut",
          })
          .to(
            word,
            { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "power2.inOut" },
            "<",
          )
          .to(lupa, { autoAlpha: 0.35, scale: 0.92, duration: 0.35 })
          // the search that proves it
          .to(typing, {
            n: t.query.length,
            duration: 1.1,
            ease: `steps(${t.query.length})`,
            onUpdate: () => {
              queryEl.textContent = t.query.slice(0, Math.round(typing.n));
            },
          })
          .fromTo(
            pill,
            { borderColor: "rgba(82, 62, 237, 0.7)" },
            { borderColor: "rgba(12, 12, 18, 0.1)", duration: 0.35 },
          )
          // results land — the brand is already first
          .to(rows, {
            autoAlpha: 1,
            y: 0,
            duration: 0.45,
            stagger: 0.16,
            ease: "expo.out",
          })
          .to(badge, { scale: 1, duration: 0.4, ease: "back.out(2.5)" })
          .fromTo(
            rows[0],
            { boxShadow: "0 0 0 0 rgba(82, 62, 237, 0.35)" },
            {
              boxShadow: "0 0 0 10px rgba(82, 62, 237, 0)",
              duration: 0.9,
              ease: "power2.out",
            },
            "<",
          )
          .to({}, { duration: 1.8 });
      });
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <SceneFrame tag={t.tag}>
        <div className="space-y-4 p-5">
          {/* the Google mark (multicolour, gently flipping in 3D) and the
              word it stands for. The earlier GLB rendered as a blue blob, so
              the recognisable mark is drawn crisply and given depth in CSS. */}
          <div className="flex items-center justify-center gap-5 py-1">
            <div
              className="h-24 w-24 shrink-0"
              style={{ perspective: "600px" }}
            >
              <div className="grid h-full w-full place-items-center [transform-style:preserve-3d] motion-safe:animate-[logo-flip_7s_ease-in-out_infinite]">
                <GoogleG className="h-16 w-16 drop-shadow-[0_10px_18px_rgba(12,12,18,0.22)]" />
              </div>
            </div>
            <div className="relative">
              <p
                data-seo-word
                className="text-4xl font-bold tracking-[0.28em] text-ink0"
              >
                SEO
              </p>
              <Lupa
                data-lupa=""
                className="absolute -left-3 top-1/2 h-11 w-11 -translate-y-1/2"
              />
            </div>
          </div>

          {/* search */}
          <div
            data-pill
            className="flex h-11 min-w-0 items-center rounded-full border border-line-dark bg-paper0 px-4"
          >
            <span data-query className="truncate text-[0.8rem] text-ink0">
              {t.query}
            </span>
            <span
              className="caret"
              style={{ height: "0.9em" }}
              aria-hidden="true"
            />
          </div>

          {/* results — the brand first, no shuffle needed */}
          <ol className="space-y-2.5">
            {t.results.map((r) => (
              <li
                key={r.host}
                data-row=""
                className={`min-w-0 rounded-lg border p-3 ${
                  r.ours
                    ? "border-[rgba(82,62,237,0.35)] bg-paper0"
                    : "border-line-dark bg-paper2"
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      r.ours ? "bg-accent" : "bg-ink0/15"
                    }`}
                    aria-hidden="true"
                  />
                  <span
                    className={`min-w-0 truncate text-[0.7rem] tracking-[0.06em] ${
                      r.ours ? "text-accent" : "text-ink2"
                    }`}
                  >
                    {r.host}
                  </span>
                  {r.ours ? (
                    <Badge
                      data-badge=""
                      className="ml-auto h-auto shrink-0 rounded-sm border-transparent bg-accent px-1.5 py-0.5 text-[0.65rem] font-bold text-white"
                    >
                      {t.badge}
                    </Badge>
                  ) : null}
                </div>
                <p
                  className={`mt-1 truncate text-[0.8rem] ${
                    r.ours ? "font-bold text-ink0" : "text-ink1"
                  }`}
                >
                  {r.title}
                </p>
              </li>
            ))}
          </ol>

          <p className="annotation">{t.caption}</p>
        </div>
      </SceneFrame>
    </div>
  );
}
