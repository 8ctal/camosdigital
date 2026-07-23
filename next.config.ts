import type { NextConfig } from "next";

/**
 * Static export — the site is served by GitHub Pages on camosdigital.com,
 * which hosts files only (no Node runtime). Consequences worth remembering:
 *   • No API routes / server actions. Flee's chat answers from the KB in the
 *     browser (lib/assistant/answer.ts) and Google reviews are baked at build
 *     time by scripts/fetch-reviews.mjs into public/reviews.json.
 *   • next/image needs `unoptimized` (there is no image optimizer at runtime).
 *   • trailingSlash keeps /blog/ resolving to /blog/index.html on Pages.
 * Moving to a host with a server runtime? Drop `output` and restore the
 * routes — nothing else in the app depends on this.
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
