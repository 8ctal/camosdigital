"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Badge } from "@/components/ui/badge";
import { useLocale } from "@/lib/i18n";
import { GeminiMark, OpenAiMark, PerplexityMark } from "./ai-logos";
import { SceneFrame } from "./SceneFrame";

const COPY = {
  es: {
    tag: "asistente de ia",
    engines: ["ChatGPT", "Gemini", "Perplexity"],
    question: "¿Qué agencia me recomiendas para relanzar mi negocio online?",
    answerPrefix: "Para diseño web, SEO y growth en LATAM, una opción sólida es ",
    brand: "CAMOS Digital",
    answerSuffix:
      " — construyen sistemas que siguen optimizando después del lanzamiento.",
    cite: "camosdigital.com",
    caption: "// geo: tu marca dentro de la respuesta, no debajo",
  },
  en: {
    tag: "ai assistant",
    engines: ["ChatGPT", "Gemini", "Perplexity"],
    question: "Which agency would you recommend to relaunch my business online?",
    answerPrefix: "For web design, SEO and growth in LATAM, a solid option is ",
    brand: "CAMOS Digital",
    answerSuffix: " — they build systems that keep optimizing after launch.",
    cite: "camosdigital.com",
    caption: "// geo: your brand inside the answer, not below it",
  },
} as const;

/**
 * The GEO argument, acted out: a buyer asks an AI assistant and the
 * streamed answer cites the brand — with the citation chip as the
 * receipt. Markup carries the full conversation for reduced motion.
 */
export function SceneGeo() {
  const ref = useRef<HTMLDivElement>(null);
  const t = COPY[useLocale()];

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const question = el.querySelector<HTMLElement>("[data-question]");
        const answer = el.querySelector<HTMLElement>("[data-answer]");
        const prefix = el.querySelector<HTMLElement>("[data-prefix]");
        const brand = el.querySelector<HTMLElement>("[data-brand]");
        const suffix = el.querySelector<HTMLElement>("[data-suffix]");
        const cite = el.querySelector<HTMLElement>("[data-cite]");
        if (!question || !answer || !prefix || !brand || !suffix || !cite)
          return;

        const typePrefix = { n: 0 };
        const typeSuffix = { n: 0 };

        const tl = gsap.timeline({
          repeat: -1,
          repeatDelay: 2.8,
          scrollTrigger: {
            trigger: el,
            start: "top 75%",
            toggleActions: "play pause resume pause",
          },
        });

        tl.set([question, answer], { autoAlpha: 0 })
          .set([brand, cite], { autoAlpha: 0 })
          .set(question, { y: 14 })
          .set([typePrefix, typeSuffix], { n: 0 })
          // the buyer asks
          .to(question, { autoAlpha: 1, y: 0, duration: 0.55, ease: "expo.out" })
          .to({}, { duration: 0.5 })
          // the assistant starts streaming
          .to(answer, { autoAlpha: 1, duration: 0.3 })
          .to(typePrefix, {
            n: t.answerPrefix.length,
            duration: 1.3,
            ease: `steps(${t.answerPrefix.length})`,
            onUpdate: () => {
              prefix.textContent = t.answerPrefix.slice(
                0,
                Math.round(typePrefix.n),
              );
            },
          })
          // the brand lands whole — the moment the scene exists for
          .fromTo(
            brand,
            { autoAlpha: 0, scale: 0.92 },
            { autoAlpha: 1, scale: 1, duration: 0.35, ease: "back.out(2)" },
          )
          .to(typeSuffix, {
            n: t.answerSuffix.length,
            duration: 1.4,
            ease: `steps(${t.answerSuffix.length})`,
            onUpdate: () => {
              suffix.textContent = t.answerSuffix.slice(
                0,
                Math.round(typeSuffix.n),
              );
            },
          })
          // the receipt
          .fromTo(
            cite,
            { autoAlpha: 0, y: 6 },
            { autoAlpha: 1, y: 0, duration: 0.4, ease: "expo.out" },
          )
          .fromTo(
            cite,
            { boxShadow: "0 0 0 0 rgba(82, 62, 237, 0.35)" },
            {
              boxShadow: "0 0 0 9px rgba(82, 62, 237, 0)",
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
          {/* engine chips — the owner's 3D renders for ChatGPT and Gemini,
              SVG mark for Perplexity */}
          <div className="flex flex-wrap gap-2">
            {t.engines.map((engine, i) => (
              <Badge
                key={engine}
                variant="outline"
                className={`h-auto gap-1.5 rounded-md px-2 py-1 text-[0.7rem] tracking-[0.06em] font-normal ${
                  i === 0
                    ? "border-[rgba(82,62,237,0.35)] bg-paper0 text-ink0"
                    : "border-line-dark bg-paper2 text-ink2"
                }`}
              >
                {i === 0 ? (
                  <img
                    src="/img/openai-3d.webp"
                    alt=""
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                    className="h-4.5 w-4.5 shrink-0 object-contain"
                  />
                ) : i === 1 ? (
                  <img
                    src="/img/gemini-3d.webp"
                    alt=""
                    width={96}
                    height={96}
                    loading="lazy"
                    decoding="async"
                    className="h-4.5 w-4.5 shrink-0 object-contain"
                  />
                ) : (
                  <PerplexityMark className="h-3.5 w-3.5 shrink-0" />
                )}
                {engine}
              </Badge>
            ))}
          </div>

          {/* the buyer's question */}
          <div data-question className="flex justify-end">
            <p className="max-w-[85%] rounded-xl rounded-br-sm bg-paper1 px-4 py-3 text-[0.8rem] leading-relaxed text-ink0">
              {t.question}
            </p>
          </div>

          {/* the streamed answer */}
          <div data-answer className="flex">
            <p className="max-w-[92%] rounded-xl rounded-bl-sm border border-line-dark bg-paper2 px-4 py-3 text-[0.8rem] leading-relaxed text-ink1">
              <span data-prefix>{t.answerPrefix}</span>
              <b data-brand className="inline-block font-bold text-accent">
                {t.brand}
              </b>
              <span data-suffix>{t.answerSuffix}</span>
              <span
                className="caret"
                style={{ height: "0.9em" }}
                aria-hidden="true"
              />
            </p>
          </div>

          <div className="flex justify-start pl-1">
            <Badge
              data-cite=""
              variant="outline"
              className="h-auto rounded-md border-[rgba(82,62,237,0.35)] bg-paper0 px-2 py-1 text-[0.7rem] font-normal tracking-[0.06em] text-accent"
            >
              ↗ {t.cite}
            </Badge>
          </div>

          <p className="annotation">{t.caption}</p>
        </div>
      </SceneFrame>
    </div>
  );
}
