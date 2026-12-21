// SEO/AEO pass (branch seo): copy-rule scan over every source file that can reach a page, JSON-LD or llms.txt, and
// a route file for every content page in src/data/guides.ts. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css|json|txt|mjs)$/.test(n) ? [p] : [];
  });
const FILES = [...walk(path.join(ROOT, "app")), ...walk(path.join(ROOT, "src")), path.join(ROOT, "public/llms.txt")];

// Sebastian's copy rules (nextjs/CLAUDE.md, CONTEXT FLAGS). "aros" stays out until he decides.
const BANNED: [RegExp, string][] = [
  [/armaz[oó]n|armazones/i, "armazón"],
  [/montura/i, "montura"],
  [/[—–]/, "long dash"],
  [/optómetra/i, "optómetras as staff"],
  [/tarjeta/i, "card payment"],
  [/rastreable|rastreo/i, "tracking promise"],
  [/garant[ií]a de satisfacci/i, "satisfaction guarantee"],
  [/(el|los|las|la) m[aá]s barat[oa]s?/i, "cheapest claim"],
  [/\baros\b/i, "aros (pending decision)"],
  [/10 a 14/, "old delivery time"],
  [/2do par|segundo par al/i, "2do par offer"],
  // Confirmed product truths (2026-12-18): a bolsita de microfibra comes with every order (no hard case, no
  // separate cloth); coatings are optional paid extras; delivery is 1 a 3 semanas.
  [/estuche|\bpaño\b/i, "case or cloth (only the bolsita de microfibra is included)"],
  [/2 a 3 semanas|14 a 21 d/i, "old delivery time"],
  [/traen? (tratamiento )?(anti-?rayones|protecci[oó]n uv)|(vienen?|viene) (siempre|con todos)/i, "coating claimed as included"],
  // Brand Style Guide section 7: no tracking-style promise, delivery is "1 a 3 semanas" (Dec 20, 2026).
  [/avisamos cuando est[eé] en camino|gu[ií]a de rastreo/i, "tracking-style delivery promise"],
];

test("no banned words in app/, src/ or public/llms.txt", () => {
  const hits: string[] = [];
  for (const f of FILES) {
    const lines = readFileSync(f, "utf8").split("\n");
    lines.forEach((line, i) => {
      for (const [re, why] of BANNED) if (re.test(line)) hits.push(`${path.relative(ROOT, f)}:${i + 1} ${why}`);
    });
  }
  // offer.ts is the dormant 2do par rule (OFF, imported nowhere); its own comments name the offer.
  assert.deepEqual(hits.filter((h) => !h.startsWith("src/lib/offer.ts")), []);
});

test("every content page in guides.ts has a route file and a sitemap entry source", () => {
  const src = readFileSync(path.join(ROOT, "src/data/guides.ts"), "utf8");
  const paths = [...src.matchAll(/path: "(\/[a-z0-9/-]+)"/g)].map((m) => m[1]);
  assert.ok(paths.length >= 15, `found ${paths.length} paths`);
  for (const p of [...paths, "/guias"]) assert.ok(existsSync(path.join(ROOT, "app", p, "page.tsx")), `app${p}/page.tsx missing`);
  assert.match(readFileSync(path.join(ROOT, "app/sitemap.ts"), "utf8"), /SEO_PAGES/);
});

test("/lentes/ninos is a page, not a redirect", () => {
  assert.doesNotMatch(readFileSync(path.join(ROOT, "next.config.ts"), "utf8"), /source: "\/lentes\/ninos"/);
  assert.ok(existsSync(path.join(ROOT, "app/lentes/ninos/page.tsx")));
});

test("llms.txt covers the store basics", () => {
  const t = readFileSync(path.join(ROOT, "public/llms.txt"), "utf8");
  for (const s of ["SINPE Móvil", "1 a 3 semanas", "+506 8586 7060", "/guias/distancia-pupilar", "Limón", "laboratorio óptico certificado"]) assert.ok(t.includes(s), `llms.txt lacks ${s}`);
});

// Locked Brand Style Guide (2026-12-18, white + green): no blue, no cream or beige, no serif, gold only on stars.
test("locked palette and one sans family across styles and components", () => {
  const WARM = /#(F7F4EF|F6F2EA|F2EDE4|E6E2DA|FAF8F5|F4F2ED|E5E0D7|ECE9E2|D6D3CD|13162A|F7F3EC|ECE8E1)\b|rgb\(19 22 42/i;
  const SERIF = /newsreader|fraunces|georgia|--font-serif|font-display:\s*var|(?<!sans-)\bserif\b/i;
  // The V2 navy (#163A5F, hover #0F2B47), its tokens, and blue-tinted slate grays are gone for good.
  const BLUE = /163a5f|0f2b47|--color-navy|--navy\b|azul marino suave|#1f2937|#cbd5e1|#94a3b8|#e8eef5|rgba?\(15,? 23,? 42/i;
  const hits: string[] = [];
  for (const f of [...FILES, path.join(ROOT, "admin/board.css")].filter((f) => !f.endsWith(".gen.ts") && !f.endsWith(".json"))) {
    readFileSync(f, "utf8").split("\n").forEach((line, i) => {
      if (WARM.test(line)) hits.push(`${path.relative(ROOT, f)}:${i + 1} warm/cream color`);
      if (SERIF.test(line)) hits.push(`${path.relative(ROOT, f)}:${i + 1} serif font`);
      if (BLUE.test(line)) hits.push(`${path.relative(ROOT, f)}:${i + 1} blue color`);
    });
  }
  assert.deepEqual(hits, []);
  assert.ok(!existsSync(path.join(ROOT, "public/fonts/newsreader-latin-400-normal.woff2")));
  const css = readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
  assert.match(css, /--color-ink: #1d1d1f;/i);
  assert.match(css, /--color-brand: #06633c;/i);
  assert.match(css, /\.site-footer \{ background: var\(--color-brand\)/);
  assert.match(readFileSync(path.join(ROOT, "src/styles/redesign.css"), "utf8"), /\.site-footer \{ background: var\(--color-brand\)/);
  assert.doesNotMatch(readFileSync(path.join(ROOT, "src/lib/server/admin-assets.gen.ts"), "utf8"), BLUE);
});

test("product page: no rating bars, delivery 7 to 21 days in JSON-LD", () => {
  const pdp = readFileSync(path.join(ROOT, "src/components/product/ProductPage.tsx"), "utf8");
  assert.match(pdp, /transitTime: \{ "@type": "QuantitativeValue", minValue: 7, maxValue: 21, unitCode: "DAY" \}/);
  assert.doesNotMatch(readFileSync(path.join(ROOT, "src/lib/site.ts"), "utf8"), /RATING_BREAKDOWN/);
  assert.doesNotMatch(readFileSync(path.join(ROOT, "src/components/Reviews.tsx"), "utf8"), /rv-bar|RATING_BREAKDOWN/);
});

test("home Modelos favoritos: six $45 models only, no $30 models", () => {
  const home = readFileSync(path.join(ROOT, "app/page.tsx"), "utf8");
  assert.match(home, /const FAVORITES = homeFavorites\(6\);/);
  assert.doesNotMatch(home, /\$30 o \$45 sin graduaci/);
  const cat = readFileSync(path.join(ROOT, "src/lib/catalog.ts"), "utf8");
  assert.match(cat, /export const FAVORITE_PRICE = 45;/);
  assert.match(cat, /export const homeFavorites = \(n = 6\) => featuredFrames\(FRAMES\.length\)\.filter\(\(f\) => f\.price === FAVORITE_PRICE\)\.slice\(0, n\);/);
  // Same rule over the real catalog data: favorites first, then spreadsheet order, $45 only.
  const { frames } = JSON.parse(readFileSync(path.join(ROOT, "src/data/catalog.generated.json"), "utf8")) as { frames: { slug: string; price: number; featured: boolean }[] };
  const picks = [...frames].sort((a, b) => Number(b.featured) - Number(a.featured)).filter((f) => f.price === 45).slice(0, 6);
  assert.equal(picks.length, 6);
  assert.ok(picks.every((f) => f.price === 45 && f.featured), picks.map((f) => `${f.slug} $${f.price}`).join(", "));
  assert.deepEqual(picks.map((f) => f.slug), ["november", "versus", "milo", "sutherlin", "delaware", "danny"]);
});
