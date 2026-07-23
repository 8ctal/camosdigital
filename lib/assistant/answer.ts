import {
  CTA_URL,
  HANDOFF,
  MATCH_THRESHOLD,
  search,
  type CtaKind,
} from "./kb";

/**
 * Flee's answer, resolved in the browser.
 *
 * The site ships as a static export (GitHub Pages), so there is no server to
 * call — the knowledge base runs client-side instead. Same contract the old
 * /api/assistant route returned, so the chat panel is unchanged, and the same
 * hard rule applies: answer only from the KB, otherwise hand off to a human.
 *
 * If the site ever moves to a host with a server runtime, put the LLM call
 * back behind an API route and keep this as the offline fallback.
 */

export type AssistantReply = {
  reply: string;
  source: "kb" | "fallback";
  cta: { type: CtaKind; url: string } | null;
};

export type AssistantLocale = "es" | "en";

export function answerFromKb(
  question: string,
  locale: AssistantLocale,
): AssistantReply {
  const [best] = search(question, 1);

  if (!best || best.score < MATCH_THRESHOLD) {
    return {
      reply: HANDOFF[locale],
      source: "fallback",
      cta: { type: "calendly", url: CTA_URL.calendly },
    };
  }

  return {
    reply: best.entry[locale],
    source: "kb",
    cta: best.entry.cta
      ? { type: best.entry.cta, url: CTA_URL[best.entry.cta] }
      : null,
  };
}
