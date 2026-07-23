"use client";

import { createElement, useRef, type ReactNode, type ElementType } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

type RevealProps = {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** vertical travel in px */
  y?: number;
  stagger?: number;
  /** ScrollTrigger start position */
  start?: string;
};

/**
 * Scroll reveal orchestrator. Any descendant carrying `data-reveal` rises
 * softly into place (staggered) when this wrapper enters the viewport.
 * If no descendant is marked, the wrapper itself animates.
 * Reduced motion → content simply stays visible.
 */
export function Reveal({
  children,
  className = "",
  as: Tag = "div",
  y = 28,
  stagger = 0.09,
  start = "top 78%",
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const marked = el.querySelectorAll<HTMLElement>("[data-reveal]");
      const items = marked.length > 0 ? Array.from(marked) : [el];

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(items, { y, opacity: 0, willChange: "transform, opacity" });
        gsap.to(items, {
          y: 0,
          opacity: 1,
          duration: 1.15,
          ease: "expo.out",
          stagger,
          scrollTrigger: {
            trigger: el,
            start,
            once: true,
          },
          onComplete: () => gsap.set(items, { clearProps: "willChange" }),
        });
      });
    },
    // exhaustive-deps doesn't cover useGSAP — keep these in sync manually
    { scope: ref, dependencies: [y, stagger, start] },
  );

  // createElement instead of <Tag>: r3f's global JSX augmentation collapses
  // polymorphic tag props to `never` once fiber is in the type graph.
  return createElement(Tag, { ref, className }, children);
}
