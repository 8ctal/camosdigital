"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { useLiteMode } from "@/lib/lite";

type TypewriterProps = {
  /** cycled in order; the first one is what SSR, no-JS and lite mode show */
  words: readonly string[];
  /** what a screen reader hears instead of the animated letters */
  srLabel: string;
  className?: string;
  /** seconds per typed character */
  speed?: number;
  /** seconds the finished word stays on screen */
  hold?: number;
};

/**
 * Terminal typing device for the hero headline (design-ideas/text_writing).
 * GSAP drives a character counter with a steps() ease — no per-frame React
 * state, no TextPlugin. The first word is rendered server-side so the
 * headline is complete before hydration; reduced motion and lite mode keep
 * that word and never animate. The animated letters are hidden from
 * assistive tech, which reads `srLabel` instead.
 */
export function Typewriter({
  words,
  srLabel,
  className = "",
  speed = 0.055,
  hold = 1.7,
}: TypewriterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const lite = useLiteMode();

  useEffect(() => {
    const el = ref.current;
    if (!el || lite || words.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const proxy = { n: 0 };
    const write = (word: string) => () => {
      el.textContent = word.slice(0, Math.round(proxy.n));
    };

    const tl = gsap.timeline({ repeat: -1, paused: true });
    words.forEach((word, i) => {
      const steps = Math.max(word.length, 1);
      tl.set(proxy, { n: 0 })
        .to(proxy, {
          n: steps,
          duration: steps * speed,
          ease: `steps(${steps})`,
          onUpdate: write(word),
        })
        .to({}, { duration: i === words.length - 1 ? hold * 1.2 : hold })
        .to(proxy, {
          n: 0,
          duration: steps * speed * 0.45,
          ease: `steps(${steps})`,
          onUpdate: write(word),
        })
        .to({}, { duration: 0.14 });
    });

    // only runs while the headline is on screen and the tab is in front
    let inView = false;
    const sync = () => {
      if (inView && document.visibilityState === "visible") tl.play();
      else tl.pause();
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      tl.kill();
      el.textContent = words[0];
    };
  }, [words, speed, hold, lite]);

  return (
    <>
      <span ref={ref} aria-hidden="true" className={className}>
        {words[0]}
      </span>
      <span className="sr-only">{srLabel}</span>
    </>
  );
}
