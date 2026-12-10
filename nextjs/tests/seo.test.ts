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
  for (const s of ["SINPE Móvil", "2 a 3 semanas", "+506 7003 0553", "/guias/distancia-pupilar", "Limón", "laboratorio óptico certificado"]) assert.ok(t.includes(s), `llms.txt lacks ${s}`);
});
