"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useLocale } from "@/lib/i18n";

const COPY = {
  es: { label: "Volver al inicio" },
  en: { label: "Back to top" },
} as const;

/**
 * Back-to-hero control, on the LEFT — Flee no longer does this job (he's the
 * chat now, on the right). Appears once you're a screen deep, scrolls home
 * through Lenis, and its up arrow points where it takes you.
 */
export function BackToTop() {
  const t = COPY[useLocale()];
  const { scrollTo } = useLenis();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={t.label}
      title={t.label}
      onClick={() => scrollTo("#top")}
      className={`fixed bottom-4 left-3 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full border border-line-strong bg-bg1/85 text-txt0 backdrop-blur-md transition-all duration-300 hover:border-[rgba(129,137,254,0.45)] hover:text-txt0 sm:left-5 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <ArrowUp className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
