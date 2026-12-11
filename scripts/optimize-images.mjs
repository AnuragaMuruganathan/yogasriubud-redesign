// Builds compressed, responsive WebP variants from the original site assets.
// Originals live in _originals/img (git- and vercel-ignored); output goes to public/img
// plus a manifest at lib/images.json used by the <Img> component.
// Run: node scripts/optimize-images.mjs
import sharp from "sharp";
import fs from "node:fs/promises";
import path from "node:path";

const SRC = "_originals/img";
const OUT = "public/img";
const WIDTHS = [640, 960, 1280, 1600];
// Slugs shown big enough (hero, tall tiles, room main photo, lightbox) to need a 1600w file.
const BIG = new Set(["villa-joglo-pool", "g-villa-pool-dining", "flower-pool", "villa-pool-day", "spa",
  "double-1", "double-2", "double-3", "twin-1", "twin-2", "twin-3", "villa-4", "villa-1", "villa-2"]);
const isGallery = (s) => s.startsWith("g-") || ["courtyard-pool", "villa-pool-terrace"].includes(s);

// slug -> original filename (only assets actually used on the site)
const MAP = {
  // hero + about
  "hotel-pool": "Yoga-Sri-Hotel-Spa.jpg",
  "courtyard-pool": "Yoga-Sri-Ubud-1.jpg",
  "villa-bedroom-wood": "Yoga-Sri-Ubud-3.jpg",
  "villa-garden-pool": "Yoga-Sri-Ubud-4.jpg",
  "villa-pool-terrace": "Yoga-Sri-Ubud-2.jpg",
  "villa-joglo-pool": "One-Bedroom-Pool-Villa-8.jpg",
  "villa-pool-day": "One-Bedroom-Pool-Villa-10.jpg",
  "flower-pool": "One-Bedroom-Pool-Villa-6.jpg",
  "flower-pool-2": "One-Bedroom-Pool-Villa-7.jpg",
  "balcony-view": "One-Bedroom-Pool-Villa-30.jpg",
  "rattan-lamps": "One-Bedroom-Pool-Villa-21.jpg",
  // deluxe double
  "double-1": "Deluxe-Room-14.jpg",
  "double-2": "Deluxe-Room-26.jpg",
  "double-3": "Deluxe-Room-15.jpg",
  "double-4": "Deluxe-Room-24.jpg",
  "double-5": "Deluxe-Room-28.jpg",
  // deluxe twin
  "twin-1": "Deluxe-Room-2.jpg",
  "twin-2": "Deluxe-Room-7.jpg",
  "twin-3": "Deluxe-Room-4.jpg",
  "twin-4": "Deluxe-Room-5.jpg",
  "twin-5": "Deluxe-Room-6.jpg",
  // villa with private pool
  "villa-1": "One-Bedroom-Pool-Villa-12.jpg",
  "villa-2": "One-Bedroom-Pool-Villa-14.jpg",
  "villa-3": "One-Bedroom-Pool-Villa-19.jpg",
  "villa-4": "One-Bedroom-Pool-Villa-27.jpg",
  "villa-5": "One-Bedroom-Pool-Villa-23.jpg",
  // experience
  "spa": "INKA.jpg",
  "restaurant": "firstferro_11zon.jpg",
  "flower-bath": "Deluxe-Room-11.jpg",
  // gallery
  "g-swans": "Deluxe-Room-18.jpg",
  "g-kettle": "Deluxe-Room-27.jpg",
  "g-villa-lounge": "One-Bedroom-Pool-Villa-15.jpg",
  "g-villa-living": "One-Bedroom-Pool-Villa-16.jpg",
  "g-villa-pool-dining": "One-Bedroom-Pool-Villa-18.jpg",
  "g-villa-shower": "One-Bedroom-Pool-Villa-25.jpg",
  "g-villa-bath-niche": "One-Bedroom-Pool-Villa-26.jpg",
  "g-villa-vanity": "One-Bedroom-Pool-Villa-31.jpg",
  "g-villa-bed-garden": "One-Bedroom-Pool-Villa-5.jpg",
  "g-villa-roses": "One-Bedroom-Pool-Villa-1.jpg",
  "g-amenities": "One-Bedroom-Pool-Villa-24.jpg",
  "g-villa-bed-wood": "One-Bedroom-Pool-Villa-13.jpg",
};

const manifest = {};
await fs.mkdir(OUT, { recursive: true });
await fs.mkdir("lib", { recursive: true });

for (const [slug, file] of Object.entries(MAP)) {
  const input = path.join(SRC, file);
  const meta = await sharp(input).metadata();
  const variants = [];
  const cap = BIG.has(slug) || isGallery(slug) ? 1600 : 1280;
  const targets = WIDTHS.filter((w) => w < meta.width && w <= cap);
  if (!targets.length || targets.at(-1) < Math.min(meta.width, cap)) targets.push(Math.min(meta.width, cap));
  for (const w of [...new Set(targets)]) {
    const out = `${slug}-${w}.webp`;
    await sharp(input).rotate().resize({ width: w }).webp({ quality: 72, effort: 6 }).toFile(path.join(OUT, out));
    variants.push({ w, src: `/img/${out}` });
  }
  manifest[slug] = { w: meta.width, h: meta.height, variants };
}

// Amenity icons: original PNGs, resized (used as CSS masks so they take the brand colour)
const ICONS = { pool: "swimming-pool2.png", wifi: "wifi-internet.png", transfer: "bus1.png", parking: "free-parking.png", garden: "garden.png" };
await fs.mkdir(`${OUT}/icons`, { recursive: true });
for (const [k, f] of Object.entries(ICONS)) {
  await sharp(path.join(SRC, f)).resize(96).png({ compressionLevel: 9, palette: true }).toFile(`${OUT}/icons/${k}.png`);
}

// Logo: original file, kept as PNG with alpha at 2x+ display size
await sharp(path.join(SRC, "WhatsApp-Image-2026-02-24-at-07.58.11.png")).resize({ height: 220 }).webp({ quality: 90, alphaQuality: 100 }).toFile(`public/logo.webp`);
// Lotus mark (logo without the wordmark), used as a CSS mask for decoration
{
  const top = await sharp(path.join(SRC, "WhatsApp-Image-2026-02-24-at-07.58.11.png")).extract({ left: 0, top: 0, width: 498, height: 360 }).png().toBuffer();
  await sharp(top).trim().resize({ height: 220 }).webp({ quality: 80, alphaQuality: 90 }).toFile(`public/lotus-mark.webp`);
}
await sharp(path.join(SRC, "cropped-WhatsApp-Image-2026-02-24-at-07.58.11.png")).resize(192).png({ compressionLevel: 9 }).toFile(`app/icon.png`);
await sharp(path.join(SRC, "cropped-WhatsApp-Image-2026-02-24-at-07.58.11.png")).resize(180).flatten({ background: "#ffffff" }).png().toFile(`app/apple-icon.png`);

await fs.writeFile("lib/images.json", JSON.stringify(manifest, null, 1));
console.log(`done: ${Object.keys(manifest).length} images`);
