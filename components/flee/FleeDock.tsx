"use client";

import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import { useLocale } from "@/lib/i18n";
import { useLiteMode } from "@/lib/lite";
import { openFleeChat } from "./fleeChat";

const COPY = {
  es: { label: "Abrir chat con Flee" },
  en: { label: "Open chat with Flee" },
} as const;

/**
 * Mobile-only tap target under Flee's dock (FleeStage parks him on this
 * exact box on phones — keep the geometry in sync with DOCK_* there).
 * Flee renders above on the z-40 canvas; tapping him now opens the chat —
 * he IS the assistant. The back-to-top control moved to its own arrow on
 * the left. Reduced motion and lite mode never dock Flee, so a chat glyph
 * fills the box there.
 */
export function FleeDock() {
  const t = COPY[useLocale()];
  const [visible, setVisible] = useState(false);
  const lite = useLiteMode();

  useEffect(() => {
    const onScroll = () =>
      setVisible(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      aria-label={t.label}
      onClick={openFleeChat}
      className={`fixed bottom-4 right-3 z-30 h-20 w-20 rounded-full transition-opacity duration-300 sm:hidden ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      {/* contact shadow under his feet — sells the 3D presence on paper */}
      <span
        aria-hidden="true"
        className="absolute bottom-0.5 left-1/2 h-3.5 w-14 -translate-x-1/2 rounded-[100%] bg-black/40 blur-[7px]"
      />
      {/* reduced motion and lite mode never dock Flee — chat glyph instead */}
      <span
        aria-hidden="true"
        className={`absolute inset-2 place-items-center rounded-full border border-line-strong bg-bg1/85 text-txt0 shadow-lg ${
          lite ? "grid" : "hidden motion-reduce:grid"
        }`}
      >
        <MessageCircle className="h-5 w-5 text-accent2" strokeWidth={2} />
      </span>
    </button>
  );
}
