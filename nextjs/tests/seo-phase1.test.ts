// SEO Phase 1 (SEO_PLAN.md section 3): Product JSON-LD merchant fields, Organization type, fixed sitemap lastmod,
// server-side category lists, /preguntas-frecuentes, AI search crawlers, titles, H1s, OG images, footer links and the
// delivery wording. Source-level checks; tests/seo.check.mjs checks the same things on a running build. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
type Photo = { avif: string; webp?: string };
const { frames } = JSON.parse(read("src/data/catalog.generated.json")) as { frames: { slug: string; categories: string[]; colors: { photos: Record<string, Photo> }[] }[] };

test("Product JSON-LD: return policy, shipping rate, validFrom, WebP image array, no per-frame rating", () => {
  const pdp = read("src/components/product/ProductPage.tsx");
  assert.match(pdp, /hasMerchantReturnPolicy: RETURN_POLICY/);
  assert.match(pdp, /"@type": "MerchantReturnPolicy"/);
  assert.match(pdp, /applicableCountry: "CR"/);
  assert.match(pdp, /returnPolicyCategory: "https:\/\/schema\.org\/MerchantReturn/);
  assert.match(pdp, /shippingRate: \{ "@type": "MonetaryAmount", value: "0", currency: "USD" \}/);
  assert.match(pdp, /validFrom: OFFER_VALID_FROM/);
  assert.match(read("src/lib/seo.ts"), /export const OFFER_VALID_FROM = "\d{4}-\d{2}-\d{2}";/);
  assert.match(pdp, /image: VIEWS\.map\(\(v\) => first\.photos\[v\.view\]\)\.filter\(\(s\) => s\?\.webp\)\.map\(\(s\) => absoluteUrl\(s!\.webp!\)\)/);
  assert.doesNotMatch(pdp, /aggregateRating|"@type": "Review"/);
  // Every frame's first color really has the three WebP views on disk.
  for (const f of frames) for (const v of ["front", "side", "top"]) {
    const w = f.colors[0].photos[v]?.webp;
    assert.ok(w && existsSync(path.join(ROOT, "public", w)), `${f.slug} ${v}.webp missing`);
  }
});

test("Organization JSON-LD: online store only, no Optician, no invented sameAs", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /"@type": \["Organization", "OnlineStore"\],/);
  assert.doesNotMatch(layout, /"Optician"/);
  assert.doesNotMatch(layout, /sameAs:/);
});

test("sitemap: fixed lastmod (never new Date()), lists /preguntas-frecuentes", () => {
  const sm = read("app/sitemap.ts");
  assert.doesNotMatch(sm, /new Date\(\)/);
  assert.match(sm, /const CATALOG_UPDATED = new Date\("\d{4}-\d{2}-\d{2}T00:00:00\.000Z"\);/);
  assert.match(sm, /"\/preguntas-frecuentes",/);
});

test("home canonical has the trailing slash, like sitemap.xml and the Organization url", () => {
  assert.match(read("src/lib/seo.ts"), /export const HOME_URL = `\$\{SITE_URL\}\/`;/);
  const home = read("app/page.tsx");
  assert.match(home, /<link rel="canonical" href=\{HOME_URL\} \/>/);
  assert.match(home, /<link rel="alternate" hrefLang="es-CR" href=\{HOME_URL\} \/>/);
  assert.match(home, /<link rel="alternate" hrefLang="x-default" href=\{HOME_URL\} \/>/);
  assert.doesNotMatch(home, /alternates:/, "no second (slashless) canonical from metadata");
});

test("category pages: the frame list is filtered on the server for that category", () => {
  const page = read("src/components/catalog/CatalogPage.tsx");
  assert.match(page, /const list = cat \? framesIn\(cat\.id\) : FRAMES;/);
  assert.match(page, /const data = filterData\(list\);/);
  assert.match(page, /Object\.fromEntries\(list\.map/);
  assert.match(page, /numberOfItems: list\.length/);
  assert.match(page, /cat \? cat\.intro :/, "each category shows its own intro");
  for (const id of ["mujer", "hombre", "unisex"]) {
    assert.match(read(`app/lentes/(generated)/${id}/page.tsx`), new RegExp(`<CatalogPage cat=\\{categoryById\\("${id}"\\)!\\} />`));
  }
  assert.match(read("src/lib/catalog.ts"), /export const framesIn = \(id: CategoryId\) => FRAMES\.filter\(\(f\) => f\.categories\.includes\(id\)\);/);
});

test("/preguntas-frecuentes: page, FAQPage JSON-LD, unique questions, product truths", async () => {
  const page = read("app/preguntas-frecuentes/page.tsx");
  assert.match(page, /faqJsonLd\(FAQ_GROUPS\.flatMap\(\(g\) => g\.items\)\)/);
  assert.match(page, /alternatesFor\("\/preguntas-frecuentes"\)/);
  const content = read("src/data/content.ts");
  assert.match(content, /export const FAQ_GROUPS/);
  assert.match(content, /bolsita de microfibra para guardarlos/);
  assert.match(content, /son extras opcionales con costo/);
});

test("robots.txt: AI search crawlers allowed, private paths still blocked", () => {
  const r = read("app/robots.ts");
  for (const bot of ["OAI-SearchBot", "PerplexityBot", "Google-Extended"]) {
    assert.match(r, new RegExp(`\\{ userAgent: "${bot}", allow: "/", disallow: PRIVATE_PATHS \\}`), bot);
  }
  assert.doesNotMatch(r, /userAgent: "Google-Extended", disallow: "\/"/);
  const priv = r.match(/const PRIVATE_PATHS = \[([^\]]+)\]/)?.[1] ?? "";
  for (const p of ["/admin", "/api/", "/checkout", "/carrito"]) assert.ok(priv.includes(`"${p}"`), `robots must disallow ${p}`);
});

test("titles fit (60 chars max with the brand), product H1 says Lentes, OG images are WebP", () => {
  const title = (src: string) => src.match(/title: \{ absolute: "([^"]+)" \}/)?.[1] ?? "";
  for (const f of ["app/page.tsx", "app/lentes/page.tsx", "app/catalogo/page.tsx", "app/preguntas-frecuentes/page.tsx"]) {
    const t = title(read(f));
    assert.ok(t && t.length <= 58, `${f}: ${t.length} ${t}`);
  }
  const guides = read("src/data/guides.ts");
  const ninos = guides.match(/path: "\/lentes\/ninos",[\s\S]*?title: "([^"]+)"/)?.[1] ?? "";
  assert.ok(ninos.length <= 58, `/lentes/ninos title ${ninos.length}`);
  const precio = guides.match(/path: "\/guias\/precio-de-lentes-graduados-en-costa-rica",[\s\S]*?title: "([^"]+)",\s*description: "([^"]+)"/);
  assert.ok(precio && precio[1].length <= 60 && /hasta 60% menos/.test(precio[1] + precio[2]) && !/\$\d/.test(precio[1] + precio[2]), "price guide meta: savings angle, no dollar figure");
  assert.match(read("src/components/product/ProductHero.tsx"), /<h1 className="pdp-title">\{`Lentes \$\{frame\.name\}`\}<\/h1>/);
  const meta = read("src/lib/route-meta.ts");
  assert.match(meta, /url: shareShot\(f\)\.webp \?\? shareShot\(f\)\.avif/);
  assert.doesNotMatch(meta, /mainShot\(f\.colors\[0\]\)\.avif, width/);
});

test("footer links the buried SEO pages and the FAQ hub", () => {
  const footer = read("src/components/Footer.tsx");
  for (const p of ["/lentes-y-tratamientos/alto-indice", "/lentes-y-tratamientos/fotocromaticos", "/lentes-y-tratamientos/antirreflejo", "/guias/materiales", "/lentes/forma/rectangulares", "/lentes/forma/cuadrados", "/lentes/forma/redondos", "/preguntas-frecuentes"]) {
    assert.ok(footer.includes(`href: "${p}"`), `footer lacks ${p}`);
  }
});

test("one stylesheet link per CSS file in the layout (no duplicate imports)", () => {
  const imports = [...read("app/layout.tsx").matchAll(/^import "([^"]+\.css)";/gm)].map((m) => m[1]);
  assert.equal(new Set(imports).size, imports.length);
});
