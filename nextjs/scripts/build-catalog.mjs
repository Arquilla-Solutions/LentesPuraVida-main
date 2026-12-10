#!/usr/bin/env node
// Builds the catalog for the Next.js site from the Astro site's data (read only, never edited):
//   ../src/data/products.ts      Spanish copy of the frame spreadsheet "catalogo_lentes_pura_vida"
//   ../src/assets/Glasses/       frame photos, <Frame>/<Color folder>/<Frame Color> - <View>.avif
// Writes:
//   public/frames/<slug>/<color-slug>/<view>.avif       640 x 320, background lifted to white
//   public/frames/<slug>/<color-slug>/<view>-sm.avif    320 wide, for cards on phones
//   public/frames/<slug>/<color-slug>/<view>.webp       640 wide fallback for browsers without AVIF
//   src/data/catalog.generated.json
//
// Only frame-alone views (front, side, top) are copied. Photos of people ("On Man", "on woman",
// "on male", "men", ...) never match and never leave the Astro folder. Frames without photos are
// left out of `frames` and listed in `hidden`. Supplier ratings and review counts are NOT copied.
//
// Run: npm run catalog   (needs Node 22.6+ for .ts imports; sharp for the resized variants)

import { copyFile, mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(HERE, "..");
const ASTRO = path.resolve(APP, "..");
const PRODUCTS_TS = path.join(ASTRO, "src/data/products.ts");
const GLASSES = path.join(ASTRO, "src/assets/Glasses");
const OUT_IMG = path.join(APP, "public/frames");
const OUT_JSON = path.join(APP, "src/data/catalog.generated.json");

const VIEWS = ["front", "side", "top"];
const SMALL_WIDTH = 320;
// Every supplier photo background measured 245-246 (checked 2026-12-10); 255/245 maps it to white.
const WHITE_LIFT = 255 / 245;

// Spanish color (products.ts) <-> English color (folder names). Same table as ../src/lib/photos.ts.
const SPANISH_TO_ENGLISH = {
  "amarillo": "yellow", "azul": "blue", "azul claro": "light blue", "azul marino": "navy",
  "azul marino mate": "matte navy", "azul mate": "matte blue", "azul transparente": "clear blue",
  "beige mate": "matte beige", "blanco": "white", "blanco esmerilado": "frosted white",
  "blanco mate": "matte white", "borgoña": "burgundy", "borgoña mate": "matte burgundy",
  "carey": "tortoise", "carey mate": "matte tortoise", "floral": "floral", "floral mate": "matte floral",
  "gris": "gray", "gris mate": "matte gray", "marrón": "brown", "marrón claro": "light brown",
  "marrón mate": "matte brown", "marrón transparente": "brown clear", "menta": "mint",
  "naranja": "orange", "negro": "black", "negro mate": "matte black", "negro y blanco": "black & white",
  "negro y marrón": "black & brown", "rojo": "red", "rojo y floral": "red & floral", "rosa": "pink",
  "rosa mate": "matte pink", "rosa neón": "neon pink", "transparente": "clear",
  "transparente esmerilado": "frosted clear", "transparente mate": "matte clear", "verde": "green",
  "verde azulado": "teal", "verde mate": "matte green", "verde oliva": "olive green",
};
const ENGLISH_TO_SPANISH = Object.fromEntries(
  Object.entries(SPANISH_TO_ENGLISH).map(([es, en]) => [en, es[0].toUpperCase() + es.slice(1)]),
);
// Folder names with no Spanish twin in products.ts, or with a typo on disk.
ENGLISH_TO_SPANISH["clear gray"] = "Gris transparente";
ENGLISH_TO_SPANISH["matte tortiose"] = "Carey mate";
const FALLBACK_SWATCH = { bg: "#9a9aa3" };

const slugify = (s) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/&/g, " y ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** "Bandon Black - Front.avif" -> "front"; people shots and odd names -> null. */
function viewOf(file) {
  const m = file.replace(/\.[a-z0-9]+$/i, "").match(/\s-\s*(front|side|top)\s*$/i);
  return m ? m[1].toLowerCase() : null;
}
/** "Black (Bandon)" -> "Black"; "Bandon Black" -> "Black". */
function colorFromFolder(folder, frame) {
  const paren = folder.match(/^(.+?)\s*\(.+\)$/);
  if (paren) return paren[1].trim();
  if (folder.toLowerCase().startsWith(frame.toLowerCase() + " ")) return folder.slice(frame.length + 1).trim();
  return folder.trim();
}
/** "Potter Matte Black - front.avif" -> "Matte Black". */
function colorFromFile(file, frame) {
  const base = file.replace(/\.[a-z0-9]+$/i, "").replace(/\s*-\s*(front|side|top)\s*$/i, "").trim();
  return base.toLowerCase().startsWith(frame.toLowerCase() + " ") ? base.slice(frame.length + 1).trim() : base;
}
const norm = (s) => s.toLowerCase().replace(/tortiose/g, "tortoise").replace(/\s+/g, " ").trim();

async function listDir(p) {
  return (await readdir(p, { withFileTypes: true })).sort((a, b) => a.name.localeCompare(b.name));
}

/** frame folder -> [{ colorEn, files: { front, side, top } (absolute paths) }] */
async function scanPhotos() {
  const out = new Map();
  for (const frameDir of await listDir(GLASSES)) {
    if (!frameDir.isDirectory()) continue;
    const frame = frameDir.name;
    const colors = new Map();
    const add = (colorEn, view, abs, exact) => {
      const key = norm(colorEn);
      if (!colors.has(key)) colors.set(key, { colorEn, files: {}, exact: {} });
      const c = colors.get(key);
      // Two files for one view in one folder (November "Brown" also holds "November Clear"):
      // the file whose name matches the folder color wins.
      if (c.files[view] && c.exact[view] && !exact) return;
      c.files[view] = abs;
      c.exact[view] = exact;
    };
    for (const entry of await listDir(path.join(GLASSES, frame))) {
      const abs = path.join(GLASSES, frame, entry.name);
      if (entry.isFile()) {
        const view = viewOf(entry.name);
        if (view) add(colorFromFile(entry.name, frame), view, abs, true);
        continue;
      }
      const colorEn = colorFromFolder(entry.name, frame);
      for (const f of await listDir(abs)) {
        if (!f.isFile()) continue;
        const view = viewOf(f.name);
        if (!view) continue;
        const exact = norm(colorFromFile(f.name, frame)) === norm(colorEn);
        add(colorEn, view, path.join(abs, f.name), exact);
      }
    }
    const list = [...colors.values()].filter((c) => Object.keys(c.files).length);
    if (list.length) out.set(frame, list);
  }
  return out;
}

/** Same rules as ../src/lib/catalog.ts productCategories(). Kids live only in "ninos". */
function categoriesOf(p) {
  if (p.kids) return ["ninos"];
  const cats = [];
  if (p.gender === "Hombre / Mujer") cats.push("unisex", "hombre");
  if (p.gender === "Hombre / Mujer" || p.gender === "Mujer") cats.push("mujer");
  return cats;
}

async function main() {
  const { products, COLOR_SWATCHES } = await import(pathToFileURL(PRODUCTS_TS).href);
  let sharp = null;
  try { sharp = (await import("sharp")).default; } catch { console.warn("sharp not found: no -sm / .webp variants"); }

  const photos = await scanPhotos();
  await rm(OUT_IMG, { recursive: true, force: true });

  const frames = [];
  const hidden = [];
  let files = 0;
  let bytes = 0;
  const viewCount = { front: 0, side: 0, top: 0 };

  for (const p of products) {
    const shots = photos.get(p.name);
    if (!shots) {
      hidden.push({ slug: p.slug, name: p.name, kids: p.kids, reason: "no photos" });
      continue;
    }
    const colors = [];
    for (const c of shots) {
      const name = ENGLISH_TO_SPANISH[norm(c.colorEn)] ?? c.colorEn;
      const slug = slugify(c.colorEn);
      const dir = path.join(OUT_IMG, p.slug, slug);
      await mkdir(dir, { recursive: true });
      const out = {};
      for (const view of VIEWS) {
        const src = c.files[view];
        if (!src) continue;
        const base = `/frames/${p.slug}/${slug}/${view}`;
        const img = sharp ? sharp(src) : null;
        const meta = img ? await img.metadata() : { width: 640, height: 320 };
        if (sharp) {
          // Supplier shots sit on #F6F6F6. Lift that to pure white so CSS multiply melts it into our warm panels.
          const lift = () => sharp(src).linear(WHITE_LIFT, 0);
          await lift().avif({ quality: 64, effort: 5 }).toFile(path.join(dir, `${view}.avif`));
          await lift().resize({ width: SMALL_WIDTH }).avif({ quality: 60, effort: 5 }).toFile(path.join(dir, `${view}-sm.avif`));
          await lift().webp({ quality: 80 }).toFile(path.join(dir, `${view}.webp`));
        } else {
          await copyFile(src, path.join(dir, `${view}.avif`));
        }
        for (const f of await readdir(dir)) if (f.startsWith(view)) bytes += (await stat(path.join(dir, f))).size;
        files += sharp ? 3 : 1;
        viewCount[view]++;
        out[view] = {
          avif: `${base}.avif`,
          ...(sharp ? { avifSm: `${base}-sm.avif`, webp: `${base}.webp` } : {}),
          w: meta.width,
          h: meta.height,
        };
      }
      colors.push({ name, slug, en: c.colorEn, swatch: COLOR_SWATCHES[name] ?? FALLBACK_SWATCH, photos: out });
    }
    frames.push({
      slug: p.slug,
      name: p.name,
      alt: p.alt,
      desc: p.desc,
      price: p.framePrice,
      comparePrice: p.comparePrice,
      material: p.material,
      shape: p.shape,
      rim: p.rim,
      weight: p.weight,
      sizes: p.sizes,
      primarySize: p.primarySize,
      features: p.features,
      gender: p.gender,
      kids: p.kids,
      categories: categoriesOf(p),
      // The supplier rating is only used to pick favorites; the number itself is not copied.
      featured: Boolean(p.rating),
      colors,
    });
  }

  const catalog = {
    note: "GENERATED by scripts/build-catalog.mjs from ../src/data/products.ts and ../src/assets/Glasses. Do not edit.",
    source: "Google Sheet catalogo_lentes_pura_vida (34 frames, EyeBuyDirect, April 2026), via ../src/data/products.ts",
    counts: {
      spreadsheetFrames: products.length,
      framesWithPhotos: frames.length,
      hiddenFrames: hidden.length,
      colors: frames.reduce((n, f) => n + f.colors.length, 0),
      views: viewCount,
      kidsFrames: products.filter((p) => p.kids).map((p) => p.name),
      imageFiles: files,
      imageBytes: bytes,
    },
    frames,
    hidden,
  };
  await mkdir(path.dirname(OUT_JSON), { recursive: true });
  await writeFile(OUT_JSON, JSON.stringify(catalog, null, 2) + "\n");
  console.log(JSON.stringify(catalog.counts, null, 2));
  if (!existsSync(OUT_JSON)) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
