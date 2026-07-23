"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useLocale } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/site";
import { answerFromKb } from "@/lib/assistant/answer";
import { FLEE_CHAT_OPEN } from "./fleeChat";
import { fleeScreen } from "./fleePosition";

type Turn = {
  role: "user" | "assistant";
  content: string;
  cta?: { type: "calendly" | "email" | "quote"; url: string } | null;
};

const COPY = {
  es: {
    open: "Pregúntale a Flee",
    short: "Flee",
    title: "Flee",
    subtitle: "// asistente — en pruebas",
    close: "cerrar el chat",
    greeting:
      "Hola, soy Flee. Puedo contarte qué hacemos, cómo trabajamos y cómo contactarnos. ¿Qué necesitas saber?",
    suggestions: [
      "¿Qué servicios ofrecen?",
      "¿Cuánto cuesta un proyecto?",
      "¿Cómo los contacto?",
      "¿Cuánto se demoran?",
    ],
    placeholder: "Escribe tu pregunta…",
    send: "enviar",
    thinking: "pensando…",
    error: `Se me cayó la señal. Escríbenos a ${CONTACT_EMAIL} y te respondemos igual.`,
    ctaLabel: { calendly: "agendar llamada", email: "escribir al equipo", quote: "armar cotización" },
    disclaimer: "// respondo con información del sitio; lo demás lo ve un humano",
    dismissBubble: "cerrar mensaje",
    bubbles: [
      "¿Buscas algo? Puedo ayudarte.",
      "¿Cuánto costaría tu proyecto?",
      "¿Hablamos de tu marca o tu web?",
    ],
  },
  en: {
    open: "Ask Flee",
    short: "Flee",
    title: "Flee",
    subtitle: "// assistant — in testing",
    close: "close chat",
    greeting:
      "Hi, I'm Flee. I can tell you what we do, how we work and how to reach us. What do you need?",
    suggestions: [
      "What services do you offer?",
      "How much does a project cost?",
      "How do I contact you?",
      "How long does it take?",
    ],
    placeholder: "Type your question…",
    send: "send",
    thinking: "thinking…",
    error: `I lost the signal. Write to ${CONTACT_EMAIL} and we'll answer anyway.`,
    ctaLabel: { calendly: "book a call", email: "write to the team", quote: "build a quote" },
    disclaimer: "// I answer from this site's information; anything else goes to a human",
    dismissBubble: "dismiss message",
    bubbles: [
      "Looking for something? I can help.",
      "Curious what your project would cost?",
      "Want to talk brand or website?",
    ],
  },
} as const;

/** how the proactive chat bubble paces itself */
const BUBBLE_DELAY_MS = 6000;
const BUBBLE_SHOW_MS = 9000;
const BUBBLE_GAP_MS = 28000;
const BUBBLE_MAX_SHOWS = 3;

/**
 * Flee's chat surface — phase 1 of ASSISTANT.md. The panel is a plain
 * client component talking to /api/assistant, which answers from the local
 * knowledge base today and from a free-tier model the day a key exists.
 * Nothing is stored: the conversation lives in component state and dies
 * with the tab.
 */
export function FleeAssistant() {
  const locale = useLocale();
  const t = COPY[locale];
  const { scrollTo } = useLenis();

  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<readonly Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  const [bubble, setBubble] = useState<number | null>(null);
  const [hasChatted, setHasChatted] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);

  // any surface (the mobile Flee dock, a bubble) can open the chat
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(FLEE_CHAT_OPEN, onOpen);
    return () => window.removeEventListener(FLEE_CHAT_OPEN, onOpen);
  }, []);

  // once the visitor has actually chatted, Flee stops piping up
  useEffect(() => {
    if (open) setHasChatted(true);
  }, [open]);

  /* The launcher stays out of the hero: that screen already owns its two
     bottom corners, and nobody asks a question before reading a word. */
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      setVisible(window.scrollY > window.innerHeight * 0.6);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
  }, [turns, busy]);

  /* Flee occasionally leans in with a chat bubble — a few times, then he
     lets it be. Never while the panel is open or before you've scrolled in,
     and never again once you've chatted. */
  useEffect(() => {
    if (!visible || open || hasChatted) {
      setBubble(null);
      return;
    }
    let cancelled = false;
    let shows = 0;
    let idx = 0;
    let hideTimer: ReturnType<typeof setTimeout>;
    let nextTimer: ReturnType<typeof setTimeout>;

    const showOne = () => {
      if (cancelled || shows >= BUBBLE_MAX_SHOWS) return;
      setBubble(idx % t.bubbles.length);
      hideTimer = setTimeout(() => {
        setBubble(null);
        idx += 1;
        shows += 1;
        nextTimer = setTimeout(showOne, BUBBLE_GAP_MS);
      }, BUBBLE_SHOW_MS);
    };

    const startTimer = setTimeout(showOne, BUBBLE_DELAY_MS);
    return () => {
      cancelled = true;
      clearTimeout(startTimer);
      clearTimeout(hideTimer);
      clearTimeout(nextTimer);
    };
  }, [visible, open, hasChatted, t.bubbles.length]);

  /* The bubble literally leans out of Flee: on desktop it tracks his live
     screen position (published by FleeStage) so it reads as him speaking,
     not the chat corner. When he's off (lite mode) or on phones, it falls
     back to a fixed spot above the dock. */
  useEffect(() => {
    if (bubble === null || open) return;
    const desktop = window.matchMedia("(min-width: 640px)").matches;
    let raf = 0;
    const place = () => {
      const el = bubbleRef.current;
      if (el) {
        const w = el.offsetWidth;
        const h = el.offsetHeight;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        let tx: number;
        let ty: number;
        if (desktop && fleeScreen.visible) {
          // bubble's bottom-right corner sits just up-left of Flee's center
          tx = fleeScreen.x - w + 6;
          ty = fleeScreen.y - h - 10;
        } else {
          const gap = desktop ? 20 : 12;
          tx = vw - w - gap;
          ty = vh - h - 108; // clear of the launcher / dock
        }
        tx = Math.max(8, Math.min(tx, vw - w - 8));
        ty = Math.max(72, Math.min(ty, vh - h - 12));
        el.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
      }
      raf = requestAnimationFrame(place);
    };
    raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [bubble, open]);

  const ask = async (question: string) => {
    const text = question.trim();
    if (text.length === 0 || busy) return;

    const history: Turn[] = [...turns, { role: "user", content: text }];
    setTurns(history);
    setDraft("");
    setBusy(true);

    // answered in the browser from the knowledge base — the site is a static
    // export, so there is no endpoint to call. The short pause just lets the
    // "thinking" state read naturally instead of snapping.
    try {
      const data = answerFromKb(text, locale);
      await new Promise((resolve) => setTimeout(resolve, 260));
      setTurns([
        ...history,
        { role: "assistant", content: data.reply, cta: data.cta },
      ]);
    } catch {
      setTurns([...history, { role: "assistant", content: t.error }]);
    } finally {
      setBusy(false);
    }
  };

  const onCta = (cta: NonNullable<Turn["cta"]>) => {
    if (cta.type === "quote") {
      setOpen(false);
      requestAnimationFrame(() => scrollTo("#quote", -80));
      return;
    }
    window.open(cta.url, cta.type === "calendly" ? "_blank" : "_self", "noopener");
  };

  return (
    <>
      {open ? (
        <section
          role="dialog"
          aria-label={t.open}
          data-lenis-prevent
          className="panel fixed bottom-20 right-3 z-40 flex max-h-[min(70svh,32rem)] w-[min(23rem,calc(100vw-1.5rem))] flex-col sm:right-5 sm:bottom-24"
        >
          <header className="flex items-center gap-3 border-b border-line px-4 py-3">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent/15">
              <span className="caret" style={{ marginLeft: 0 }} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold text-txt0">{t.title}</p>
              <p className="annotation truncate">{t.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={t.close}
              className="ml-auto inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line text-txt2 transition-colors duration-200 hover:border-[rgba(129,137,254,0.45)] hover:text-txt0"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </header>

          <div
            ref={logRef}
            aria-live="polite"
            className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[0.85rem] leading-relaxed"
          >
            <p className="rounded-2xl rounded-bl-sm bg-bg1 px-3.5 py-2.5 text-txt1">
              {t.greeting}
            </p>

            {turns.map((turn, i) => {
              const cta = turn.cta;
              return (
              <div key={`${turn.role}-${i}`}>
                <p
                  className={
                    turn.role === "user"
                      ? "ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-3.5 py-2.5 text-txt0"
                      : "rounded-2xl rounded-bl-sm bg-bg1 px-3.5 py-2.5 text-txt1"
                  }
                >
                  {turn.content}
                </p>
                {cta ? (
                  <button
                    type="button"
                    onClick={() => onCta(cta)}
                    className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-full border border-line-strong px-3.5 py-1.5 text-[0.75rem] text-txt1 transition-colors duration-200 hover:border-[rgba(129,137,254,0.45)] hover:bg-hover-accent hover:text-txt0"
                  >
                    {t.ctaLabel[cta.type]}
                    <span aria-hidden="true">→</span>
                  </button>
                ) : null}
              </div>
              );
            })}

            {busy ? <p className="annotation">{t.thinking}</p> : null}

            {turns.length === 0 ? (
              <div className="flex flex-wrap gap-2 pt-1">
                {t.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="cursor-pointer rounded-full border border-line px-3 py-1.5 text-[0.75rem] text-txt2 transition-colors duration-200 hover:border-[rgba(129,137,254,0.45)] hover:text-txt0"
                  >
                    {s}
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
            className="flex items-center gap-2 border-t border-line px-3 py-3"
          >
            <label className="sr-only" htmlFor="flee-input">
              {t.placeholder}
            </label>
            <input
              id="flee-input"
              ref={inputRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={t.placeholder}
              maxLength={600}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-full border border-line bg-bg0 px-4 py-2.5 text-[0.85rem] text-txt0 outline-none transition-colors duration-200 placeholder:text-txt2 focus:border-[rgba(129,137,254,0.45)]"
            />
            <button
              type="submit"
              disabled={busy || draft.trim().length === 0}
              aria-label={t.send}
              className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-accent text-txt0 transition-colors duration-200 hover:bg-accent2 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send className="h-4 w-4" strokeWidth={2} />
            </button>
          </form>

          <p className="annotation border-t border-line px-4 py-2.5">
            {t.disclaimer}
          </p>
        </section>
      ) : null}

      {/* Flee leaning in — a proactive nudge that opens the chat. On desktop
          it tracks his position (see the placement effect); on phones it
          rests above his dock. Starts off-screen until the first frame
          places it, so it never flashes in the corner. */}
      {bubble !== null && !open ? (
        <div
          ref={bubbleRef}
          style={{ transform: "translate3d(-9999px, -9999px, 0)" }}
          className="fixed left-0 top-0 z-40 flex max-w-[15rem] items-start gap-1.5 will-change-transform"
        >
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative cursor-pointer rounded-2xl rounded-br-sm border border-line-strong bg-bg1/95 px-3.5 py-2.5 text-left text-[0.8rem] leading-snug text-txt1 shadow-[0_16px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-md transition-colors duration-200 hover:text-txt0 motion-safe:animate-[flee-pulse_2.6s_ease-in-out_infinite]"
          >
            {t.bubbles[bubble]}
            {/* little tail pointing down-right toward Flee */}
            <span
              aria-hidden="true"
              className="absolute -bottom-1.5 right-3 h-3 w-3 rotate-45 border-b border-r border-line-strong bg-bg1/95"
            />
          </button>
          <button
            type="button"
            onClick={() => setBubble(null)}
            aria-label={t.dismissBubble}
            className="mt-0.5 inline-flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line text-txt2 transition-colors duration-200 hover:text-txt0"
          >
            <X className="h-3 w-3" strokeWidth={2} />
          </button>
        </div>
      ) : null}

      {/* desktop launcher — on phones the Flee dock (bottom-right) opens it */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={t.open}
        aria-hidden={!visible && !open}
        tabIndex={visible || open ? 0 : -1}
        className={`fixed bottom-4 right-3 z-40 hidden h-12 cursor-pointer items-center gap-2.5 rounded-full border border-line-strong bg-bg1/90 px-4 text-[0.8rem] text-txt1 backdrop-blur-md transition-all duration-300 hover:border-[rgba(129,137,254,0.45)] hover:text-txt0 sm:right-5 sm:inline-flex ${
          visible || open
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <MessageCircle className="h-4 w-4 text-accent2" strokeWidth={2} aria-hidden="true" />
        <span>{t.open}</span>
      </button>
    </>
  );
}
