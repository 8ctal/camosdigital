/**
 * Regenerates the brand icons from `assets/Logo Camos.svg`.
 *
 *   node scripts/make-icons.mjs
 *
 * The source is a potrace export: ONE path whose first subpath is a filled
 * tile and whose remaining subpaths knock the mark out of it. A knockout is
 * invisible on a dark browser tab, so this lifts those inner subpaths out as a
 * positive white shape and centres them on a dark rounded tile.
 *
 * Writes app/icon.svg, app/apple-icon.png, app/favicon.ico and
 * public/logo.{svg,png} (the last one feeds Organization.logo in the JSON-LD).
 * Rasterising needs playwright + chromium available; the SVGs are written
 * first, so a missing browser still gets you the vector icons.
 */
import { readFileSync, writeFileSync } from "node:fs";

const SRC = "assets/Logo Camos.svg";
const TILE = "#0b0b0d"; // bg0
const MARK = "#ffffff";

/** the mark's centre and scale in the source file's user space */
const CX = 84.6;
const CY = 111;
const SCALE = 3.0; // mark ends up ~68% of the tile height

const svg = readFileSync(SRC, "utf8");
const d = svg.match(/ d="([^"]+)"/s)[1].replace(/\s+/g, " ").trim();

/* Resolve each subpath's relative `m` start to an absolute `M`: after `z` the
   cursor sits back on the previous subpath's start point. */
const parts = d.split(/(?=[Mm])/).filter(Boolean);
let startX = 0;
let startY = 0;
const marks = [];
parts.forEach((part, i) => {
  const [, dx, dy, rest] = part.match(/^[Mm]\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*(.*)$/s);
  startX = part[0] === "M" ? Number(dx) : startX + Number(dx);
  startY = part[0] === "M" ? Number(dy) : startY + Number(dy);
  if (i > 0) marks.push(`M${startX} ${startY} ${rest}`); // subpath 0 is the tile
});

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="112" fill="${TILE}"/>
  <g transform="translate(256 256) scale(${SCALE}) translate(${-CX} ${-CY})">
    <g transform="translate(0 222) scale(0.1 -0.1)" fill="${MARK}">
      <path d="${marks.join(" ")}"/>
    </g>
  </g>
</svg>
`;

writeFileSync("app/icon.svg", icon);
writeFileSync("public/logo.svg", icon);
console.log("wrote app/icon.svg, public/logo.svg");

const { chromium } = await import("playwright");
const browser = await chromium.launch();
const page = await browser.newPage();

async function raster(size) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<style>html,body{margin:0;padding:0;background:transparent}svg{display:block}</style>${icon.replace(
      'width="512" height="512"',
      `width="${size}" height="${size}"`,
    )}`,
  );
  return page.screenshot({ omitBackground: true });
}

writeFileSync("app/apple-icon.png", await raster(180));
writeFileSync("public/logo.png", await raster(512));

/* An ICO wrapping a PNG payload — the Vista-era variant every current browser
   reads, and far less code than a BMP encoder. */
const png = await raster(48);
const header = Buffer.alloc(22);
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(1, 4); // one image
header.writeUInt8(48, 6); // width
header.writeUInt8(48, 7); // height
header.writeUInt16LE(1, 10); // colour planes
header.writeUInt16LE(32, 12); // bits per pixel
header.writeUInt32LE(png.length, 14);
header.writeUInt32LE(22, 18); // payload offset
writeFileSync("app/favicon.ico", Buffer.concat([header, png]));

await browser.close();
console.log("wrote app/apple-icon.png, app/favicon.ico, public/logo.png");
