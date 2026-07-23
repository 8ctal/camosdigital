import fs from "node:fs";
import path from "node:path";

export type BrandLogo = { src: string; name: string };

const BRANDS_DIR = path.join(process.cwd(), "public", "brands");
const IMAGE_EXTENSIONS = new Set([
  ".svg",
  ".png",
  ".webp",
  ".avif",
  ".jpg",
  ".jpeg",
]);

/**
 * Server-only: real client logos dropped into public/brands/. Returns []
 * while the folder is missing or empty, which keeps the brand marquee
 * hidden — proof is never invented.
 */
export function getBrandLogos(): BrandLogo[] {
  let files: string[] = [];
  try {
    files = fs.readdirSync(BRANDS_DIR);
  } catch {
    return [];
  }

  return files
    .filter((f) => IMAGE_EXTENSIONS.has(path.extname(f).toLowerCase()))
    .sort()
    .map((f) => ({
      src: `/brands/${f}`,
      name: path.basename(f, path.extname(f)).replace(/[-_]+/g, " ").trim(),
    }));
}
