/**
 * Optimises the three service illustrations for the web.
 *
 *   node scripts/make-service-images.mjs
 *
 * Sources live in the gitignored assets/ folder (one square PNG per pillar,
 * ~850 KB each). This downsizes them to a sensible render width and writes
 * WebP into public/services/ — the versions the ServicesShowcase cards ship.
 * Regenerate whenever the source art changes.
 */
import sharp from "sharp";

const WIDTH = 1040; // ~2× the card's rendered width, enough for retina
const QUALITY = 80;

const MAP = [
  { from: "assets/images/marca_1.png", to: "public/services/brand.webp" },
  { from: "assets/images/software_2.png", to: "public/services/software.webp" },
  { from: "assets/images/crecer_3.png", to: "public/services/growth.webp" },
];

for (const { from, to } of MAP) {
  const info = await sharp(from)
    .resize({ width: WIDTH, withoutEnlargement: true })
    .webp({ quality: QUALITY })
    .toFile(to);
  console.log(`${to} — ${(info.size / 1024).toFixed(0)} KB (${info.width}×${info.height})`);
}
