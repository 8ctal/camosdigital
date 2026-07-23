"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

type LenisContextValue = {
  scrollTo: (target: string | number, offset?: number) => void;
  /** freeze page scrolling while an overlay owns the screen */
  setStopped: (stopped: boolean) => void;
  /**
   * Gently auto-advance to a pixel offset; any user scroll input cancels it.
   * `onArrive` fires only when it got there on its own — never after a cancel,
   * so guided sequences stop the moment the reader takes over.
   */
  autoScroll: (target: number, duration?: number, onArrive?: () => void) => void;
};

const LenisContext = createContext<LenisContextValue>({
  scrollTo: (target) => {
    if (typeof target === "string") {
      document.querySelector(target)?.scrollIntoView();
    } else {
      window.scrollTo(0, target);
    }
  },
  setStopped: () => {},
  autoScroll: () => {},
});

export function useLenis() {
  return useContext(LenisContext);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // trigger positions are computed against pre-swap layout; recompute once
    // the real font is in
    document.fonts.ready.then(() => ScrollTrigger.refresh());

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.09,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = (target: string | number, offset = 0) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { offset, duration: 1.4 });
    } else if (typeof target === "string") {
      document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: target, behavior: "smooth" });
    }
  };

  /* Lenis owns scrolling when it exists; under reduced motion it never
     boots, so the native scroller has to be frozen by hand instead. */
  const setStopped = (stopped: boolean) => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (stopped) lenis.stop();
      else lenis.start();
      return;
    }
    document.documentElement.style.overflow = stopped ? "hidden" : "";
  };

  /* Auto-play the scroll through a stretch (the thesis reveal), but hand
     control straight back the moment the visitor touches the wheel, a key or
     the screen. Without Lenis (reduced motion) it does nothing. */
  const autoScroll = (
    target: number,
    duration = 3.6,
    onArrive?: () => void,
  ) => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    let done = false;
    const unlisten = () => {
      window.removeEventListener("wheel", cancel);
      window.removeEventListener("touchstart", cancel);
      window.removeEventListener("keydown", cancel);
    };
    // the reader took over — freeze where we are and drop the sequence
    function cancel() {
      if (done) return;
      done = true;
      lenis!.scrollTo(lenis!.animatedScroll, { immediate: true });
      unlisten();
    }
    window.addEventListener("wheel", cancel, { passive: true });
    window.addEventListener("touchstart", cancel, { passive: true });
    window.addEventListener("keydown", cancel);
    lenis.scrollTo(target, {
      duration,
      easing: (t: number) => 1 - Math.pow(1 - t, 3),
      onComplete: () => {
        if (done) return;
        done = true;
        unlisten();
        onArrive?.();
      },
    });
  };

  return (
    <LenisContext.Provider value={{ scrollTo, setStopped, autoScroll }}>
      {children}
    </LenisContext.Provider>
  );
}
