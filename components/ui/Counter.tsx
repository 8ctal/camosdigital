"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

type CounterProps = {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  duration?: number;
  className?: string;
};

/**
 * A metric that counts up naturally when scrolled into view.
 * Reduced motion → renders the final value immediately.
 */
export function Counter({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  duration = 1.8,
  className = "",
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  const format = (n: number) =>
    `${prefix}${n.toLocaleString("en-US", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    })}${suffix}`;

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const proxy = { n: 0 };
        el.textContent = format(0);
        gsap.to(proxy, {
          n: value,
          duration,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = format(proxy.n);
          },
        });
      });
    },
    // exhaustive-deps doesn't cover useGSAP — keep these in sync manually
    { scope: ref, dependencies: [value, decimals, prefix, suffix, duration] },
  );

  return (
    <span ref={ref} className={className}>
      {format(value)}
    </span>
  );
}
