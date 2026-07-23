/**
 * Bakes real Google reviews into public/reviews.json at build time.
 *
 * The site is a static export, so there is no server to call the Places API
 * from at request time — CI runs this before `next build` instead. It is a
 * no-op (and exits 0) when the credentials are absent, so local builds and
 * forks keep working; the testimonials section then shows its honest empty
 * state. Reviews are never fabricated here.
 *
 * Env: GOOGLE_PLACES_API_KEY, GOOGLE_PLACE_ID
 */
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "reviews.json");
const key = process.env.GOOGLE_PLACES_API_KEY;
const placeId = process.env.GOOGLE_PLACE_ID;

async function main() {
  if (!key || !placeId) {
    console.log("[reviews] no GOOGLE_PLACES_API_KEY / GOOGLE_PLACE_ID — skipping");
    return;
  }

  const res = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "rating,userRatingCount,reviews",
      },
    },
  );

  if (!res.ok) {
    console.warn(`[reviews] Places API responded ${res.status} — skipping`);
    return;
  }

  const data = await res.json();
  const reviews = (data.reviews ?? [])
    .map((r) => ({
      author: r.authorAttribution?.displayName?.trim() || "Google",
      avatar: r.authorAttribution?.photoUri ?? null,
      rating: typeof r.rating === "number" ? r.rating : 5,
      text: (r.text?.text ?? r.originalText?.text ?? "").trim(),
      when: r.relativePublishTimeDescription ?? "",
    }))
    .filter((r) => r.text.length > 0);

  const payload = {
    reviews,
    rating: typeof data.rating === "number" ? data.rating : null,
    total:
      typeof data.userRatingCount === "number"
        ? data.userRatingCount
        : reviews.length,
  };

  await mkdir(path.dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(payload), "utf8");
  console.log(`[reviews] wrote ${reviews.length} review(s) to public/reviews.json`);
}

main().catch((err) => {
  // never break the build over reviews
  console.warn("[reviews] failed:", err?.message ?? err);
});
