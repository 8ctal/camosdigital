"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Button } from "@/components/ui/Button";
import { Typewriter } from "@/components/ui/Typewriter";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useBootState } from "@/lib/boot";
import { useLocale } from "@/lib/i18n";
import { CALENDLY_URL } from "@/lib/site";

const SignalField = dynamic(
  () => import("@/components/three/SignalField").then((m) => m.SignalField),
  { ssr: false },
);

const COPY = {
  es: {
    eyebrowRest: "digital — marca · marketing · software",
    heroLines: ["Construimos", "inteligencia"],
    /** the last headline line types itself through the three pillars */
    typed: ["digital.", "de marca.", "que vende.", "a tu medida."],
    typedSr: "digital",
    sub: "Branding, marketing digital y software a medida — web y móvil. Diseñamos la marca, construimos el producto y lo hacemos crecer con datos e IA.",
    ctaStart: "agendar una llamada",
    ctaQuote: "cotizar mi proyecto",
    fleeLabel: "// flee-001 — inteligencia residente",
    signal: "// señal: en vivo",
  },
  en: {
    eyebrowRest: "digital — brand · marketing · software",
    heroLines: ["We build", "digital"],
    typed: ["intelligence.", "brands.", "products.", "growth."],
    typedSr: "intelligence",
    sub: "Branding, digital marketing and custom software — web and mobile. We design the brand, build the product and grow it with data and AI.",
    ctaStart: "book a call",
    ctaQuote: "get a quote",
    fleeLabel: "// flee-001 — resident intelligence",
    signal: "// signal: live",
  },
} as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollTo, autoScroll } = useLenis();
  const { bootDone } = useBootState();
  const t = COPY[useLocale()];

  /* Not everyone scrolls, so the hero hands the reader a guided intro: after a
     beat it drifts through the thesis reveal and lands on the services, then
     lets go. One owner for the whole sequence (chained through `onArrive`) —
     driving it from two ScrollTriggers meant the first leg stopped exactly on
     the second's start line and never crossed it. Any input cancels. */
  useEffect(() => {
    if (!bootDone) return;
    let cancelled = false;
    let started = false;

    // Only watches for the reader scrolling *before* the intro begins. Once it
    // starts, this must stand down — otherwise our own programmatic scroll
    // trips it and kills the rest of the sequence. From then on, cancelling is
    // autoScroll's job (it listens for wheel/touch/key).
    const onScroll = () => {
      if (started || window.scrollY <= 20) return;
      cancelled = true;
      stopWatching();
    };
    const stopWatching = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };

    const toServices = () => {
      const services = document.querySelector("#services");
      if (cancelled || !services) return;
      const target = services.getBoundingClientRect().top + window.scrollY - 64;
      // a beat so the finished statement registers before moving on
      window.setTimeout(() => {
        if (!cancelled) autoScroll(target, 2.6);
      }, 700);
    };

    const startNudge = () => {
      if (cancelled || window.scrollY > 20) return;
      const story = document.querySelector<HTMLElement>("#story");
      if (!story) return;
      started = true;
      stopWatching();
      const top = story.getBoundingClientRect().top + window.scrollY;
      // scroll through the pinned thesis so its word reveal scrubs on the way
      const revealEnd = top + (story.offsetHeight - window.innerHeight) * 0.5;
      autoScroll(revealEnd, 5, toServices);
    };

    const timer = window.setTimeout(startNudge, 4000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true;
      stopWatching();
    };
  }, [bootDone, autoScroll]);

  // hide-on-mount + scroll departure: runs once, independent of the boot gate
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(el.querySelectorAll<HTMLElement>("[data-hero]"), {
          y: 44,
          opacity: 0,
        });

        // departure — the chapter recedes as the story begins
        gsap.to(el.querySelector("[data-hero-inner]"), {
          y: -70,
          opacity: 0.25,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom 25%",
            scrub: true,
          },
        });
      });
    },
    { scope: ref },
  );

  // entrance — fires when the boot loader hands off, right as Flee descends
  useGSAP(
    () => {
      const el = ref.current;
      if (!el || !bootDone) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to(el.querySelectorAll<HTMLElement>("[data-hero]"), {
          y: 0,
          opacity: 1,
          duration: 1.5,
          ease: "expo.out",
          stagger: 0.13,
          delay: 0.45,
        });
      });
    },
    { scope: ref, dependencies: [bootDone] },
  );

  return (
    <section
      ref={ref}
      id="top"
      className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-bg0 max-sm:justify-end max-sm:pb-14"
    >
      <SignalField className="absolute inset-0" />

      {/* legibility veil + fade into the page below */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 38% 45%, rgba(11,11,13,0.72) 0%, rgba(11,11,13,0.25) 55%, transparent 100%), linear-gradient(to bottom, rgba(11,11,13,0.5) 0%, transparent 22%, transparent 70%, #0b0b0d 100%)",
        }}
        aria-hidden="true"
      />

      <div
        data-hero-inner
        className="section-inner relative w-full px-[var(--spacing-gutter)] max-sm:text-center"
      >
        <p data-hero className="eyebrow">
          <span aria-hidden="true">[ </span>camos<b>·</b>
          {t.eyebrowRest}
          <span aria-hidden="true"> ]</span>
        </p>

        <h1 className="text-hero mt-9 font-bold text-txt0">
          {t.heroLines.map((line) => (
            <span data-hero className="block" key={line}>
              {line}
            </span>
          ))}
          <span data-hero className="block">
            <Typewriter words={t.typed} srLabel={t.typedSr} />
            <span
              className="caret"
              style={{ height: "0.82em", width: "0.5em" }}
              aria-hidden="true"
            />
          </span>
        </h1>

        <p
          data-hero
          className="mt-10 max-w-xl text-[0.95rem] leading-relaxed text-txt1 max-sm:mx-auto"
        >
          {t.sub}
        </p>

        <div
          data-hero
          className="mt-12 flex flex-wrap items-center gap-4 max-sm:justify-center"
        >
          <Button
            variant="solid"
            href={CALENDLY_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic=""
          >
            {t.ctaStart}
            <span aria-hidden="true">→</span>
          </Button>
          <Button
            variant="ghost"
            href="#quote"
            data-magnetic=""
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#quote", -80);
            }}
          >
            {t.ctaQuote}
            <span aria-hidden="true">↓</span>
          </Button>
        </div>
      </div>

      {/* Flee's zone — he descends here after boot; label sits beneath him */}
      <span
        data-hero
        className="annotation absolute right-[5%] top-[68%] hidden min-[1240px]:block"
      >
        {t.fleeLabel}
      </span>

      {/* ground line */}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-[var(--spacing-gutter)] pb-7">
        <span data-hero className="annotation">
          {t.signal}
        </span>
        <span data-hero className="annotation flex items-center gap-3">
          scroll
          <i className="block h-10 w-px animate-pulse bg-line-strong" aria-hidden="true" />
        </span>
      </div>
    </section>
  );
}
