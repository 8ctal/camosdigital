"use client";

import { memo, useCallback, useEffect, useRef } from "react";
import type { CSSProperties, ReactNode } from "react";
import { gsap } from "@/lib/gsap";
import { useLiteMode } from "@/lib/lite";

/** Local class joiner — the project has no lib/utils cn helper. */
function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

type GlowingEffectProps = {
  blur?: number;
  inactiveZone?: number;
  proximity?: number;
  spread?: number;
  movementDuration?: number;
  borderWidth?: number;
  disabled?: boolean;
  className?: string;
};

/*
 * Violet-family recolor of the reference gradient — accent (#523eed) and
 * accent2 (#8189fe) plus two siblings so the ring reads as one brand hue.
 */
const GRADIENT = `radial-gradient(circle, #8189fe 10%, #8189fe00 20%),
  radial-gradient(circle at 40% 40%, #523eed 5%, #523eed00 15%),
  radial-gradient(circle at 60% 60%, #a5aaff 10%, #a5aaff00 20%),
  radial-gradient(circle at 40% 60%, #6f5cf1 10%, #6f5cf100 20%),
  repeating-conic-gradient(
    from 236.84deg at 50% 50%,
    #8189fe 0%,
    #523eed calc(25% / var(--repeating-conic-gradient-times)),
    #a5aaff calc(50% / var(--repeating-conic-gradient-times)),
    #6f5cf1 calc(75% / var(--repeating-conic-gradient-times)),
    #8189fe calc(100% / var(--repeating-conic-gradient-times))
  )`;

/**
 * Pointer-tracked conic border glow (adapted from design-ideas/
 * glowing_effect.jsx). A masked conic gradient hugs the card border and
 * rotates toward the cursor; it stays dormant near the card center and on
 * reduced-motion / touch contexts.
 */
const GlowingEffect = memo(function GlowingEffect({
  blur = 0,
  inactiveZone = 0.55,
  proximity = 72,
  spread = 26,
  movementDuration = 1.6,
  borderWidth = 1.5,
  disabled = false,
  className,
}: GlowingEffectProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastPosition = useRef({ x: 0, y: 0 });
  const animationFrameRef = useRef(0);

  const handleMove = useCallback(
    (e?: { x: number; y: number }) => {
      if (!containerRef.current) return;

      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = requestAnimationFrame(() => {
        const element = containerRef.current;
        if (!element) return;

        const { left, top, width, height } = element.getBoundingClientRect();
        const mouseX = e?.x ?? lastPosition.current.x;
        const mouseY = e?.y ?? lastPosition.current.y;
        if (e) {
          lastPosition.current = { x: mouseX, y: mouseY };
        }

        const center = [left + width * 0.5, top + height * 0.5];
        const distanceFromCenter = Math.hypot(
          mouseX - center[0],
          mouseY - center[1],
        );
        const inactiveRadius = 0.5 * Math.min(width, height) * inactiveZone;

        if (distanceFromCenter < inactiveRadius) {
          element.style.setProperty("--active", "0");
          return;
        }

        const isActive =
          mouseX > left - proximity &&
          mouseX < left + width + proximity &&
          mouseY > top - proximity &&
          mouseY < top + height + proximity;

        element.style.setProperty("--active", isActive ? "1" : "0");
        if (!isActive) return;

        const currentAngle =
          parseFloat(element.style.getPropertyValue("--start")) || 0;
        const targetAngle =
          (180 * Math.atan2(mouseY - center[1], mouseX - center[0])) / Math.PI +
          90;
        const angleDiff = ((targetAngle - currentAngle + 180) % 360) - 180;

        const spin = { value: currentAngle };
        gsap.to(spin, {
          value: currentAngle + angleDiff,
          duration: movementDuration,
          ease: "expo.out",
          overwrite: "auto",
          onUpdate: () => {
            element.style.setProperty("--start", String(spin.value));
          },
        });
      });
    },
    [inactiveZone, proximity, movementDuration],
  );

  const lite = useLiteMode();

  useEffect(() => {
    if (disabled || lite) return;
    // hover-follow decoration only — skip under reduced motion and on
    // touch-only devices (20 cards × pointer/scroll listeners add up)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const handleScroll = () => handleMove();
    const handlePointerMove = (e: PointerEvent) => handleMove(e);

    window.addEventListener("scroll", handleScroll, { passive: true });
    document.body.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      window.removeEventListener("scroll", handleScroll);
      document.body.removeEventListener("pointermove", handlePointerMove);
    };
  }, [handleMove, disabled, lite]);

  if (disabled) return null;

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={
        {
          "--blur": `${blur}px`,
          "--spread": spread,
          "--start": "0",
          "--active": "0",
          "--glowingeffect-border-width": `${borderWidth}px`,
          "--repeating-conic-gradient-times": "5",
          "--gradient": GRADIENT,
        } as CSSProperties
      }
      className={cn(
        "pointer-events-none absolute inset-0 rounded-[inherit]",
        blur > 0 && "blur-[var(--blur)]",
        className,
      )}
    >
      <div
        className={cn(
          "rounded-[inherit]",
          'after:absolute after:inset-[calc(-1*var(--glowingeffect-border-width))] after:rounded-[inherit] after:content-[""]',
          "after:[border:var(--glowingeffect-border-width)_solid_transparent]",
          "after:[background:var(--gradient)] after:[background-attachment:fixed]",
          "after:opacity-[var(--active)] after:transition-opacity after:duration-300",
          "after:[mask-clip:padding-box,border-box] after:[mask-composite:intersect]",
          "after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]",
        )}
      />
    </div>
  );
});

type GlowCardProps = {
  children: ReactNode;
  className?: string;
};

/**
 * Light-surface card with the violet border glow. Sized/spaced by the
 * caller; the card only owns surface, border, radius and the effect.
 */
export function GlowCard({ children, className }: GlowCardProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-line-dark bg-paper2",
        "shadow-[0_1px_2px_rgba(12,12,18,0.04),0_12px_32px_-24px_rgba(12,12,18,0.25)]",
        className,
      )}
    >
      <GlowingEffect />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

export { GlowingEffect };
