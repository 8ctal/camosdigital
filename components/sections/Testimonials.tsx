"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { useLocale } from "@/lib/i18n";
import { GOOGLE_REVIEW_URL } from "@/lib/site";

type Review = {
  author: string;
  avatar: string | null;
  rating: number;
  text: string;
  when: string;
};

type ReviewsPayload = {
  reviews: Review[];
  rating: number | null;
  total: number;
};

const COPY = {
  es: {
    label: "testimonios",
    heading: "Lo que dicen quienes ya trabajan con nosotros.",
    body: "Reseñas reales, directas desde nuestro perfil de Google. Sin cuentas de humo.",
    viaGoogle: "vía Google",
    ratingSuffix: (n: number) => `${n} reseñas en Google`,
    emptyHeading: "Aún no hay reseñas públicas aquí.",
    emptyBody:
      "Cuando lleguen tus reseñas de Google, aparecen solas en esta sección. ¿Ya trabajaste con nosotros? Sé el primero en dejar una.",
    review: "dejar una reseña en Google",
  },
  en: {
    label: "testimonials",
    heading: "What the people already working with us say.",
    body: "Real reviews, straight from our Google profile. No smoke accounts.",
    viaGoogle: "via Google",
    ratingSuffix: (n: number) => `${n} Google reviews`,
    emptyHeading: "No public reviews here yet.",
    emptyBody:
      "When your Google reviews come in, they show up here automatically. Already worked with us? Be the first to leave one.",
    review: "leave a Google review",
  },
} as const;

function Stars({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} / 5`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Star
          key={i}
          className="h-3.5 w-3.5"
          strokeWidth={1.5}
          fill={i < Math.round(rating) ? "#e0912f" : "none"}
          color={i < Math.round(rating) ? "#e0912f" : "var(--color-line-dark-strong)"}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

/** Small multicolour Google mark for the "via Google" attribution. */
function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/**
 * Testimonials, wired to real Google reviews via /api/reviews. When the
 * profile has reviews they render as cards; until then (or without API keys)
 * the section shows an honest empty state that invites the first review — it
 * never fabricates quotes. Set GOOGLE_PLACES_API_KEY + GOOGLE_PLACE_ID (server)
 * to light it up, and GOOGLE_REVIEW_URL for the CTA.
 */
export function Testimonials() {
  const t = COPY[useLocale()];
  const [data, setData] = useState<ReviewsPayload | null>(null);

  /* Static export: there is no server to call the Places API from, so the
     reviews are read from a build-time file at /reviews.json (see
     scripts/fetch-reviews.mjs). Missing file → the honest empty state. */
  useEffect(() => {
    let alive = true;
    fetch("/reviews.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((json: ReviewsPayload | null) => {
        if (alive) setData(json ?? { reviews: [], rating: null, total: 0 });
      })
      .catch(() => {
        if (alive) setData({ reviews: [], rating: null, total: 0 });
      });
    return () => {
      alive = false;
    };
  }, []);

  const reviews = data?.reviews ?? [];
  const hasReviews = reviews.length > 0;

  return (
    <section id="testimonials" data-surface="light" className="section bg-paper2">
      <div className="section-inner">
        <Reveal className="max-w-2xl max-sm:mx-auto max-sm:text-center">
          <SectionLabel>{t.label}</SectionLabel>
          <h2 data-reveal className="text-h2 mt-6 font-bold text-ink0">
            {t.heading}
          </h2>
          <p data-reveal className="mt-6 text-ink1">
            {t.body}
          </p>

          {data && data.rating !== null ? (
            <div
              data-reveal
              className="mt-6 flex items-center gap-3 max-sm:justify-center"
            >
              <Stars rating={data.rating} />
              <span className="text-sm font-semibold text-ink0">
                {data.rating.toFixed(1)}
              </span>
              <span className="annotation">{t.ratingSuffix(data.total)}</span>
            </div>
          ) : null}
        </Reveal>

        {hasReviews ? (
          <Reveal className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reviews.slice(0, 6).map((r, i) => (
              <figure
                key={`${r.author}-${i}`}
                data-reveal
                className="flex flex-col rounded-2xl border border-line-dark bg-paper0 p-6 shadow-[0_20px_50px_-40px_rgba(12,12,18,0.6)]"
              >
                <Stars rating={r.rating} />
                <blockquote className="mt-4 flex-1 text-[0.9rem] leading-relaxed text-ink1">
                  {r.text.length > 240 ? `${r.text.slice(0, 240)}…` : r.text}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-line-dark pt-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full bg-paper1">
                    {r.avatar ? (
                      <img src={r.avatar} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="text-sm font-bold text-ink1">
                        {r.author.charAt(0)}
                      </span>
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink0">
                      {r.author}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] text-ink2">
                      <GoogleG className="h-3 w-3" />
                      {t.viaGoogle}
                      {r.when ? ` · ${r.when}` : ""}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </Reveal>
        ) : (
          <Reveal className="mt-12">
            <div
              data-reveal
              className="mx-auto flex max-w-xl flex-col items-center gap-5 rounded-3xl border border-dashed border-line-dark-strong bg-paper0 p-10 text-center"
            >
              <GoogleG className="h-9 w-9" />
              <div>
                <p className="text-lg font-bold text-ink0">{t.emptyHeading}</p>
                <p className="mx-auto mt-2 max-w-md text-[0.9rem] text-ink1">
                  {t.emptyBody}
                </p>
              </div>
              {GOOGLE_REVIEW_URL ? (
                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-glow inline-flex h-11 items-center gap-2 rounded-full bg-accent px-6 text-[0.85rem] font-semibold text-white transition-colors duration-200 hover:bg-accent2"
                >
                  {t.review}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
