"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

/** Elements that trigger the ring's hover-grow state. */
const HOVER_SELECTOR = "a, button, [data-cursor]";
const MAGNETIC_SELECTOR = "[data-magnetic]";

const RING_SIZE = 38;
const HOVER_SIZE = 64;
const HOVER_SCALE = HOVER_SIZE / RING_SIZE; // ≈ 1.684

const RING_LERP = 0.16;
const DOT_FOLLOW_S = 0.1;
const HOVER_TWEEN_S = 0.35;
const PRESS_TWEEN_S = 0.15;
const FADE_TWEEN_S = 0.2;

const MAGNETIC_PULL_X = 0.28;
const MAGNETIC_PULL_Y = 0.4;

/** Ticker parks itself once ring movement stays below this for SETTLE_MS. */
const SETTLE_EPS_PX = 0.01;
const SETTLE_MS = 2000;

const RING_SHADOW_IDLE = "inset 0 0 0 1px rgba(255,255,255,0.55)";
const RING_SHADOW_HOVER = "inset 0 0 0 1px rgba(255,255,255,0.95)";
const RING_BG_IDLE = "rgba(255,255,255,0)";
const RING_BG_HOVER = "rgba(255,255,255,0.06)";

const ACTIVATION_QUERY =
  "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Two-element custom cursor: a near-instant 6px dot and a lerped 38px ring,
 * both in mix-blend difference. Activates only on fine-pointer, hover-capable,
 * motion-permitting devices; otherwise the system cursor is untouched and the
 * (markup-hidden) elements never appear.
 */
export function CircleCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();

    mm.add(ACTIVATION_QUERY, () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) return;

      const root = document.documentElement;
      root.classList.add("has-custom-cursor");

      // Base centering — a CSS translate(-50%,-50%) would be clobbered by
      // gsap's x/y transforms, so bake it in as xPercent/yPercent once.
      gsap.set([dot, ring], { xPercent: -50, yPercent: -50, autoAlpha: 0 });

      const dotX = gsap.quickTo(dot, "x", { duration: DOT_FOLLOW_S, ease: "power2.out" });
      const dotY = gsap.quickTo(dot, "y", { duration: DOT_FOLLOW_S, ease: "power2.out" });

      let mouseX = 0;
      let mouseY = 0;
      let ringX = 0;
      let ringY = 0;
      let hasPointerAppeared = false;
      let isVisible = false;
      let isHovering = false;
      let isTicking = false;
      let lastUnsettledAt = 0;
      let magneticEl: Element | null = null;

      /* ── ring trail ticker (parked while settled) ─────────── */

      const tick = (): void => {
        const dx = mouseX - ringX;
        const dy = mouseY - ringY;
        ringX += dx * RING_LERP;
        ringY += dy * RING_LERP;
        gsap.set(ring, { x: ringX, y: ringY });

        const now = performance.now();
        if (Math.abs(dx) >= SETTLE_EPS_PX || Math.abs(dy) >= SETTLE_EPS_PX) {
          lastUnsettledAt = now;
        } else if (now - lastUnsettledAt > SETTLE_MS) {
          stopTicker();
        }
      };

      const startTicker = (): void => {
        if (isTicking) return;
        isTicking = true;
        lastUnsettledAt = performance.now();
        gsap.ticker.add(tick);
      };

      const stopTicker = (): void => {
        if (!isTicking) return;
        isTicking = false;
        gsap.ticker.remove(tick);
      };

      /* ── visibility ────────────────────────────────────────── */

      const setVisible = (next: boolean): void => {
        if (isVisible === next) return;
        isVisible = next;
        gsap.to([dot, ring], { autoAlpha: next ? 1 : 0, duration: FADE_TWEEN_S });
      };

      /* ── hover grow ────────────────────────────────────────── */

      const setHovering = (next: boolean): void => {
        if (isHovering === next) return;
        isHovering = next;
        gsap.to(ring, {
          scale: next ? HOVER_SCALE : 1,
          boxShadow: next ? RING_SHADOW_HOVER : RING_SHADOW_IDLE,
          backgroundColor: next ? RING_BG_HOVER : RING_BG_IDLE,
          duration: HOVER_TWEEN_S,
          ease: "expo.out",
        });
      };

      /* ── magnetic pull ─────────────────────────────────────── */

      const releaseMagnetic = (): void => {
        if (!magneticEl) return;
        gsap.to(magneticEl, { x: 0, y: 0, duration: 0.55, ease: "expo.out" });
        magneticEl = null;
      };

      const updateMagnetic = (e: PointerEvent, target: Element | null): void => {
        const next = target?.closest(MAGNETIC_SELECTOR) ?? null;
        if (next !== magneticEl) {
          releaseMagnetic();
          magneticEl = next;
        }
        if (!magneticEl) return;

        // Measure the element's untranslated center so the pull doesn't
        // feed back into itself as the element moves.
        const rect = magneticEl.getBoundingClientRect();
        const currentX = Number(gsap.getProperty(magneticEl, "x"));
        const currentY = Number(gsap.getProperty(magneticEl, "y"));
        const relX = e.clientX - (rect.left + rect.width / 2 - currentX);
        const relY = e.clientY - (rect.top + rect.height / 2 - currentY);
        gsap.to(magneticEl, {
          x: relX * MAGNETIC_PULL_X,
          y: relY * MAGNETIC_PULL_Y,
          duration: 0.4,
          ease: "power3.out",
        });
      };

      /* ── listeners ─────────────────────────────────────────── */

      const onPointerMove = (e: PointerEvent): void => {
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (!hasPointerAppeared) {
          hasPointerAppeared = true;
          ringX = mouseX;
          ringY = mouseY;
          gsap.set(dot, { x: mouseX, y: mouseY });
          gsap.set(ring, { x: ringX, y: ringY });
        }

        setVisible(true);
        dotX(mouseX);
        dotY(mouseY);
        startTicker();
        updateMagnetic(e, e.target instanceof Element ? e.target : null);
      };

      const onPointerOver = (e: PointerEvent): void => {
        const target = e.target instanceof Element ? e.target : null;
        setHovering(Boolean(target?.closest(HOVER_SELECTOR)));
      };

      const onPointerDown = (): void => {
        gsap.to(dot, { scale: 0.6, duration: PRESS_TWEEN_S, ease: "power2.out" });
      };

      const onPointerUp = (): void => {
        gsap.to(dot, { scale: 1, duration: PRESS_TWEEN_S, ease: "power2.out" });
      };

      const onDocumentLeave = (): void => {
        setVisible(false);
        setHovering(false);
        releaseMagnetic();
      };

      document.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerover", onPointerOver, { passive: true });
      document.addEventListener("pointerdown", onPointerDown, { passive: true });
      document.addEventListener("pointerup", onPointerUp, { passive: true });
      root.addEventListener("mouseleave", onDocumentLeave);

      return () => {
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerover", onPointerOver);
        document.removeEventListener("pointerdown", onPointerDown);
        document.removeEventListener("pointerup", onPointerUp);
        root.removeEventListener("mouseleave", onDocumentLeave);
        stopTicker();
        root.classList.remove("has-custom-cursor");
      };
    });
  });

  /* Both elements ship hidden and inert; only the matchMedia branch above
     ever reveals them, so touch / reduced-motion users pay nothing. */
  return (
    <>
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-[100] h-[38px] w-[38px] rounded-full opacity-0 mix-blend-difference will-change-transform shadow-[inset_0_0_0_1px_rgba(255,255,255,0.55)]"
      />
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none invisible fixed left-0 top-0 z-[100] size-1.5 rounded-full bg-white opacity-0 mix-blend-difference will-change-transform"
      />
    </>
  );
}
