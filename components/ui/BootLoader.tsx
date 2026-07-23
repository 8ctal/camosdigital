"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import {
  completeBoot,
  getBootState,
  markAssetsReady,
  subscribeBoot,
} from "@/lib/boot";
import { useLocale } from "@/lib/i18n";
import { isLite } from "@/lib/lite";

/**
 * Boot-sequence preloader — Terminal Luxury voice.
 *
 * Counter math (Vesper): a cosmetic easeOutCubic climb toward 99 over
 * COSMETIC_EASE_MS, floored by real asset progress from the boot store,
 * hard-capped at 99 until assets resolve.
 *
 * Exit gate (Prism): assetsReady AND elapsed >= MIN_DISPLAY_MS → tween to
 * 100, hold, fade the overlay, completeBoot(), unmount.
 *
 * Session fast-path: once a visitor has booted, a sessionStorage flag skips
 * the theatrics on subsequent loads (e.g. the / ↔ /en language switch, which
 * is a full navigation between root layouts) — a quick sweep to 100 and out.
 */

const COPY = {
  es: {
    eyebrowRest: "digital — estudio ai-first",
    statuses: [
      "montando campo de señal",
      "cargando espécimen flee-001",
      "calibrando el iris",
      "abriendo la cámara",
    ],
    ready: "umbral listo",
    bootAnnotation: "// secuencia de arranque",
  },
  en: {
    eyebrowRest: "digital — ai-first studio",
    statuses: [
      "mounting signal-field",
      "loading specimen flee-001",
      "calibrating iris tracking",
      "opening chamber",
    ],
    ready: "threshold ready",
    bootAnnotation: "// boot sequence",
  },
} as const;

const SESSION_KEY = "camos:booted";

const SCRAMBLE_CHARSET = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789·—/";
const STATUS_CYCLE_MS = 620;
const SCRAMBLE_MS = 500;
const COSMETIC_EASE_MS = 2200;
const MIN_DISPLAY_MS = 900;
const PRE_READY_CAP = 99;
const FINAL_TWEEN_S = 0.2;
const HOLD_BEFORE_EXIT_MS = 380;
const EXIT_FADE_S = 0.8;
const FAILSAFE_MS = 3500;
/* absolute ceiling — rips the overlay off with a plain setTimeout + set,
   no tweens or boot-store state involved, so no failure mode upstream
   (stalled assets, dead ticker, broken progress) can trap the visitor */
const HARD_KILL_MS = 8000;

// fast-path timings — the repeat visit gets a sweep, not a ceremony
const FAST_FAILSAFE_MS = 1500;
const FAST_TWEEN_S = 0.35;
const FAST_HOLD_MS = 150;
const FAST_EXIT_FADE_S = 0.4;

function easeOutCubic(p: number): number {
  return 1 - Math.pow(1 - p, 3);
}

function scrambleText(target: string, revealed: number): string {
  let out = "";
  for (let i = 0; i < target.length; i += 1) {
    if (i < revealed || target[i] === " ") {
      out += target[i];
    } else {
      out +=
        SCRAMBLE_CHARSET[Math.floor(Math.random() * SCRAMBLE_CHARSET.length)];
    }
  }
  return out;
}

function readHasBooted(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markHasBooted(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // storage unavailable (private mode / blocked) — full boot replays, harmless
  }
}

export function BootLoader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const statusVisualRef = useRef<HTMLSpanElement>(null);
  const statusSrRef = useRef<HTMLSpanElement>(null);
  const [isDone, setIsDone] = useState(false);
  const t = COPY[useLocale()];

  useEffect(() => {
    const root = rootRef.current;
    const counterEl = counterRef.current;
    const fillEl = fillRef.current;
    const statusVisualEl = statusVisualRef.current;
    const statusSrEl = statusSrRef.current;
    if (!root || !counterEl || !fillEl || !statusVisualEl || !statusSrEl) {
      return;
    }

    document.documentElement.classList.add("is-booting");

    const rafIds = new Set<number>();
    const timeoutIds = new Set<ReturnType<typeof setTimeout>>();
    const tweens: gsap.core.Tween[] = [];
    let unsubscribe: (() => void) | undefined;
    let isFinished = false;
    let isStatusStopped = false;

    const raf = (fn: FrameRequestCallback): void => {
      const id = requestAnimationFrame((time) => {
        rafIds.delete(id);
        fn(time);
      });
      rafIds.add(id);
    };

    const later = (fn: () => void, ms: number): void => {
      const id = setTimeout(() => {
        timeoutIds.delete(id);
        fn();
      }, ms);
      timeoutIds.add(id);
    };

    const setDisplay = (value: number): void => {
      counterEl.textContent = String(Math.round(value)).padStart(2, "0");
      fillEl.style.width = `${value}%`;
    };

    const setStatus = (text: string): void => {
      statusSrEl.textContent = text;
      statusVisualEl.textContent = text;
    };

    const exit = (): void => {
      // remove here, not only in the effect cleanup: setIsDone renders null
      // but never unmounts this component, so the cleanup never fires and
      // the class used to stay on <html> forever (with overflow:hidden it
      // silently killed native touch scroll — desktop survived only because
      // Lenis turns wheel input into programmatic scrollTo)
      document.documentElement.classList.remove("is-booting");
      markHasBooted();
      completeBoot();
      setIsDone(true);
    };

    const hasBooted = readHasBooted();

    // lite mode never mounts the Flee stage, so nothing else would ever
    // report the assets — resolve immediately
    if (isLite()) markAssetsReady();

    // failsafe — never trap the user behind a stalled asset load
    later(() => markAssetsReady(), hasBooted ? FAST_FAILSAFE_MS : FAILSAFE_MS);

    // hard kill — unconditional exit, independent of every other path
    later(() => {
      if (isFinished) return;
      isFinished = true;
      isStatusStopped = true;
      gsap.set(root, { autoAlpha: 0 });
      exit();
    }, HARD_KILL_MS);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (prefersReducedMotion) {
      // no theatrics: drop the overlay the moment assets resolve
      const exitInstantly = (): void => {
        if (isFinished) return;
        isFinished = true;
        gsap.set(root, { autoAlpha: 0 });
        exit();
      };
      if (getBootState().assetsReady) {
        exitInstantly();
      } else {
        unsubscribe = subscribeBoot(() => {
          if (getBootState().assetsReady) exitInstantly();
        });
      }
    } else if (hasBooted) {
      // session fast-path — quick sweep to 100, minimal hold, out
      const finishFast = (): void => {
        if (isFinished) return;
        isFinished = true;
        setStatus(t.ready);
        const proxy = { v: 0 };
        tweens.push(
          gsap.to(proxy, {
            v: 100,
            duration: FAST_TWEEN_S,
            ease: "power1.out",
            onUpdate: () => setDisplay(proxy.v),
            onComplete: () => {
              later(() => {
                tweens.push(
                  gsap.to(root, {
                    autoAlpha: 0,
                    duration: FAST_EXIT_FADE_S,
                    ease: "expo.out",
                    onComplete: exit,
                  }),
                );
              }, FAST_HOLD_MS);
            },
          }),
        );
      };
      if (getBootState().assetsReady) {
        finishFast();
      } else {
        unsubscribe = subscribeBoot(() => {
          if (getBootState().assetsReady) finishFast();
        });
      }
    } else {
      // status line — terminal scramble, one string per cycle
      const runStatusCycle = (index: number): void => {
        if (isStatusStopped) return;
        const target = t.statuses[index % t.statuses.length];
        statusSrEl.textContent = target;
        const cycleStart = performance.now();
        const step = (now: number): void => {
          if (isStatusStopped) return;
          const p = Math.min(1, (now - cycleStart) / SCRAMBLE_MS);
          const revealed = Math.floor(p * target.length);
          statusVisualEl.textContent =
            p >= 1 ? target : scrambleText(target, revealed);
          if (p < 1) raf(step);
        };
        raf(step);
        later(() => runStatusCycle(index + 1), STATUS_CYCLE_MS);
      };
      runStatusCycle(0);

      // gated exit — 100%, hold, fade, hand off to the page
      const finish = (fromValue: number): void => {
        if (isFinished) return;
        isFinished = true;
        isStatusStopped = true;
        setStatus(t.ready);
        const proxy = { v: fromValue };
        tweens.push(
          gsap.to(proxy, {
            v: 100,
            duration: FINAL_TWEEN_S,
            ease: "power1.out",
            onUpdate: () => setDisplay(proxy.v),
            onComplete: () => {
              later(() => {
                tweens.push(
                  gsap.to(root, {
                    autoAlpha: 0,
                    duration: EXIT_FADE_S,
                    ease: "expo.out",
                    onComplete: exit,
                  }),
                );
              }, HOLD_BEFORE_EXIT_MS);
            },
          }),
        );
      };

      // counter — cosmetic ease floored by real progress, capped pre-ready
      const bootStart = performance.now();
      const tick = (now: number): void => {
        if (isFinished) return;
        const elapsed = now - bootStart;
        const cosmetic =
          easeOutCubic(Math.min(1, elapsed / COSMETIC_EASE_MS)) *
          PRE_READY_CAP;
        const real = getBootState().progress * 100;
        const shown = Math.min(PRE_READY_CAP, Math.max(cosmetic, real));
        setDisplay(shown);
        if (getBootState().assetsReady && elapsed >= MIN_DISPLAY_MS) {
          finish(shown);
          return;
        }
        raf(tick);
      };
      raf(tick);
    }

    return () => {
      document.documentElement.classList.remove("is-booting");
      rafIds.forEach((id) => cancelAnimationFrame(id));
      timeoutIds.forEach((id) => clearTimeout(id));
      tweens.forEach((tween) => tween.kill());
      unsubscribe?.();
    };
  }, [t]);

  if (isDone) return null;

  return (
    <div
      ref={rootRef}
      id="boot-loader"
      className="fixed inset-0 z-[90] grid touch-none grid-rows-[1fr_auto_1fr] overscroll-contain bg-bg0 px-[var(--spacing-gutter)] py-8"
    >
      <noscript>
        <style>{"#boot-loader{display:none}"}</style>
      </noscript>

      {/* top — station id */}
      <div className="flex items-start justify-center">
        <p className="eyebrow">
          <span aria-hidden="true">[ </span>camos<b>·</b>
          {t.eyebrowRest}
          <span aria-hidden="true"> ]</span>
        </p>
      </div>

      {/* center — counter, track, status */}
      <div className="flex flex-col items-center gap-6 text-center">
        <div
          ref={counterRef}
          className="font-bold leading-none text-txt0 tabular-nums"
          style={{ fontSize: "clamp(2.5rem, 8vw, 4.5rem)" }}
          aria-hidden="true"
        >
          00
        </div>
        <div className="h-px w-40 overflow-hidden bg-line" aria-hidden="true">
          <div
            ref={fillRef}
            className="h-full"
            style={{
              width: "0%",
              background:
                "linear-gradient(to right, var(--color-accent), var(--color-accent2))",
            }}
          />
        </div>
        <p className="annotation" role="status" aria-live="polite">
          <span ref={statusSrRef} className="sr-only">
            {t.statuses[0]}
          </span>
          <span ref={statusVisualRef} aria-hidden="true">
            {t.statuses[0]}
          </span>
        </p>
      </div>

      {/* bottom — annotations */}
      <div className="flex items-end justify-between">
        <span className="annotation">{t.bootAnnotation}</span>
        <span className="annotation">v. mmxxvi</span>
      </div>
    </div>
  );
}
