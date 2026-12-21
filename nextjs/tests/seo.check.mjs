// SEO/AEO checks against a running server (branch seo). Run:
//   npm run build && npm run start   then   BASE=http://localhost:8787 npm run test:seo
// For every URL in /sitemap.xml: canonical, hreflang es-CR + x-default, og:locale es_CR, title/description length,
// every JSON-LD block parses and has the required fields for its type, no copy-rule words in JSON-LD or meta, every
// internal link answers 200. Plus per-page schema expectations, the answer-first paragraph (40 to 60 words) on content
// pages, robots.txt, llms.txt and the sitemap itself (lastmod, no noindex pages).
// Phase 1 (Dec 20, 2026): Product merchant fields (return policy, shipping rate, validFrom, WebP image array),
// Organization without Optician, fixed sitemap lastmod, home canonical with its slash, category pages listing only
// their own frames, /preguntas-frecuentes, AI search crawlers in robots.txt, edge Cache-Control by path, "Lentes X"
// product H1s, WebP OG images, short titles, no tracking-style delivery line, the /pv-data proxy refusing tricks.
import { readFileSync } from "node:fs";
const BASE = process.env.BASE ?? "http://localhost:8787";
const SITE = "https://lentespuravida.com";
let fail = 0;
const ok = (cond, msg) => { if (!cond) { fail++; console.log("FAIL", msg); } };
const get = (p) => fetch(BASE + p, { redirect: "manual" });
const attr = (html, re) => (html.match(re) || [])[1] ?? "";
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const BANNED = /armaz[oó]n|armazones|montura|[—–]|optómetra|tarjeta|rastreable|garant[ií]a de satisfacci|\baros\b|avisamos cuando est/i;
const CATALOG = JSON.parse(readFileSync(new URL("../src/data/catalog.generated.json", import.meta.url), "utf8"));
const PAGE_CACHE = "public, s-maxage=3600, stale-while-revalidate=86400";
const SHORT_TITLES = ["/", "/lentes", "/lentes/ninos", "/preguntas-frecuentes"];

// Which schema types each key page must carry (nested types count).
const EXPECT = {
  "/": ["Organization", "OnlineStore", "WebSite", "FAQPage"],
  // The catalog FAQ block (and its FAQPage) was dropped by the Warby redesign (d5980f4, Dec 16); not brought back here.
  "/lentes": ["ItemList", "BreadcrumbList"],
  "/lentes/mujer": ["ItemList", "BreadcrumbList"],
  "/lentes/hombre": ["ItemList", "BreadcrumbList"],
  "/lentes/unisex": ["ItemList", "BreadcrumbList"],
  "/lentes/ninos": ["Article", "BreadcrumbList", "FAQPage"],
  "/lentes/bandon": ["Product", "BreadcrumbList"],
  "/lentes/potter": ["Product", "BreadcrumbList"],
  "/lentes/forma/redondos": ["ItemList", "BreadcrumbList", "FAQPage"],
  "/lentes/forma/rectangulares": ["ItemList", "BreadcrumbList", "FAQPage"],
  "/lentes/forma/cuadrados": ["ItemList", "BreadcrumbList", "FAQPage"],
  "/guias": ["ItemList", "BreadcrumbList"],
  "/guias/distancia-pupilar": ["HowTo", "Article", "FAQPage", "BreadcrumbList"],
  "/guias/como-leer-su-receta": ["HowTo", "Article", "FAQPage", "BreadcrumbList"],
  "/guias/precio-de-lentes-graduados-en-costa-rica": ["Article", "FAQPage", "BreadcrumbList"],
  "/guias/lentes-segun-su-cara": ["Article", "FAQPage", "BreadcrumbList"],
  "/guias/materiales": ["Article", "FAQPage", "BreadcrumbList"],
  "/lentes-y-tratamientos": ["Article", "BreadcrumbList"],
  "/lentes-y-tratamientos/luz-azul": ["Article", "FAQPage", "BreadcrumbList"],
  "/lentes-y-tratamientos/progresivos": ["Article", "FAQPage", "BreadcrumbList"],
  "/como-funciona": ["FAQPage", "BreadcrumbList"],
  "/envios-y-garantia": ["FAQPage", "BreadcrumbList"],
  "/preguntas-frecuentes": ["FAQPage", "BreadcrumbList"],
};

const typesOf = (t) => (Array.isArray(t) ? t : [t]);
function* walk(node) {
  if (Array.isArray(node)) { for (const n of node) yield* walk(n); return; }
  if (node && typeof node === "object") {
    if (node["@type"]) yield node;
    for (const v of Object.values(node)) yield* walk(v);
  }
}
const today = new Date().toISOString().slice(0, 10);
function checkNode(n, p, html) {
  const t = typesOf(n["@type"]);
  const where = `${p} ${t.join("/")}`;
  if (t.includes("Organization") || t.includes("OnlineStore")) {
    ok(n.name && n.url && n.logo, `${where} name/url/logo`);
    ok(n.contactPoint?.telephone === "+506 8586 7060" && n.contactPoint.availableLanguage?.includes("es"), `${where} contactPoint WhatsApp + es`);
    ok(JSON.stringify(n.areaServed).includes("Costa Rica"), `${where} areaServed CR`);
    ok(/SINPE/.test(n.paymentAccepted) && !/card|tarjeta|cr[eé]dito/i.test(n.paymentAccepted), `${where} paymentAccepted SINPE/transferencia only`);
    ok(!n.sameAs, `${where} sameAs must stay out until real profiles exist`);
    ok(!t.includes("Optician") && !t.includes("LocalBusiness"), `${where} online store only (no Optician/LocalBusiness)`);
  }
  if (t.includes("WebSite")) ok(n.name && n.url && n.inLanguage === "es-CR", `${where} name/url/inLanguage`);
  if (t.includes("Product")) {
    const o = n.offers;
    ok(o && Number(o.price) > 0 && o.priceCurrency === "USD" && /InStock/.test(o.availability) && o.priceValidUntil >= today && /NewCondition/.test(o.itemCondition) && o.url, `${where} offers price/currency/availability/priceValidUntil/itemCondition/url`);
    ok(n.brand?.name && n.url && Array.isArray(n.image) && n.image.length, `${where} brand/url/image`);
    ok(!n.aggregateRating && !n.review, `${where} must have no aggregateRating/review`);
    ok(n.image.length === 3 && n.image.every((u) => u.startsWith(SITE) && u.endsWith(".webp")), `${where} image = 3 WebP views`);
    ok(/^\d{4}-\d{2}-\d{2}$/.test(o?.validFrom ?? "") && o.validFrom <= today, `${where} offers.validFrom`);
    const rate = o?.shippingDetails?.shippingRate;
    ok(rate?.["@type"] === "MonetaryAmount" && rate.currency === "USD" && rate.value !== undefined, `${where} shippingDetails.shippingRate`);
    const ret = o?.hasMerchantReturnPolicy;
    ok(ret?.["@type"] === "MerchantReturnPolicy" && ret.applicableCountry === "CR" && /schema\.org\/MerchantReturn/.test(ret.returnPolicyCategory ?? ""), `${where} hasMerchantReturnPolicy`);
    ok(!/garant[ií]a de satisf|devoluci[oó]n de \d+ d/i.test(JSON.stringify(ret)), `${where} return policy promises nothing the site does not`);
  }
  if (t.includes("ItemList")) ok(Array.isArray(n.itemListElement) && n.itemListElement.length > 0 && n.itemListElement.every((e, i) => e.position === i + 1 && e.url?.startsWith(SITE)), `${where} itemListElement`);
  if (t.includes("BreadcrumbList")) ok(n.itemListElement?.length >= 2 && n.itemListElement.every((e, i) => e.position === i + 1 && e.name && e.item?.startsWith(SITE)), `${where} crumbs`);
  if (t.includes("FAQPage")) {
    ok(Array.isArray(n.mainEntity) && n.mainEntity.length >= 2, `${where} mainEntity`);
    for (const q of n.mainEntity ?? []) {
      ok(q["@type"] === "Question" && q.name && q.acceptedAnswer?.["@type"] === "Answer" && q.acceptedAnswer.text, `${where} Question/acceptedAnswer: ${q.name}`);
      ok(decode(html).includes(q.name), `${where} FAQ question not visible on the page: ${q.name}`);
    }
  }
  if (t.includes("HowTo")) ok(n.name && n.step?.length >= 3 && n.step.every((s, i) => s["@type"] === "HowToStep" && s.position === i + 1 && s.name && s.text), `${where} steps`);
  if (t.includes("Article")) ok(n.headline && n.datePublished && n.author && n.publisher && n.inLanguage === "es-CR", `${where} headline/date/author/publisher`);
  if (n.aggregateRating) ok(t.includes("Organization"), `${where} aggregateRating only on the store (Organization)`);
}

const sm = await (await get("/sitemap.xml")).text();
const urls = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => ({ loc: attr(m[1], /<loc>([^<]+)<\/loc>/), lastmod: attr(m[1], /<lastmod>([^<]+)<\/lastmod>/) }));
ok(urls.length >= 55, `sitemap has ${urls.length} URLs (want 38 old + 16 SEO + /preguntas-frecuentes)`);
ok(urls.every((u) => u.lastmod), "every sitemap URL has lastmod");
// lastmod is a fixed date: the same on a second fetch, and never "now".
const sm2 = await (await get("/sitemap.xml")).text();
ok(sm2 === sm, "sitemap.xml is identical on a second fetch (no per-request lastmod)");
ok(urls.every((u) => Date.now() - new Date(u.lastmod).getTime() > 60_000), "no sitemap lastmod is the current time");
for (const p of ["/carrito", "/checkout", "/pedido-recibido", "/admin"]) ok(!sm.includes(`${SITE}${p}<`), `sitemap must not list ${p}`);
for (const p of Object.keys(EXPECT)) ok(urls.some((u) => u.loc === `${SITE}${p === "/" ? "/" : p}`), `sitemap lists ${p}`);

const links = new Set();
for (const { loc } of urls) {
  const p = loc.replace(SITE, "") || "/";
  const res = await get(p);
  const html = await res.text();
  ok(res.status === 200, `${p} status ${res.status}`);
  const head = html.slice(0, html.indexOf("</head>"));
  const canon = loc; // The home canonical keeps its slash (app/page.tsx), matching the sitemap and the Organization url.
  const title = attr(head, /<title>([^<]*)<\/title>/);
  const desc = decode(attr(head, /<meta name="description" content="([^"]*)"/));
  ok(title.length > 0 && title.length <= 70, `${p} title ${title.length}: ${title}`);
  if (SHORT_TITLES.includes(p)) ok(decode(title).length <= 58, `${p} title must fit Google (<= 58): ${decode(title).length}`);
  ok((head.match(/<link rel="canonical"/g) ?? []).length === 1, `${p} exactly one canonical`);
  ok(!/avisamos cuando est/i.test(decode(html)), `${p} tracking-style delivery line in the page`);
  if (/^\/(lentes|catalogo)(\/|$)/.test(p)) ok(res.headers.get("cache-control") === PAGE_CACHE, `${p} Cache-Control ${res.headers.get("cache-control")}`);
  const frame = CATALOG.frames.find((f) => p === `/lentes/${f.slug}`);
  if (frame) {
    ok(new RegExp(`<h1 class="pdp-title">Lentes ${frame.name}</h1>`).test(html), `${p} H1 "Lentes ${frame.name}"`);
    ok(/<meta property="og:image" content="[^"]+\.webp"/.test(head), `${p} og:image is WebP`);
  }
  const catId = ["mujer", "hombre", "unisex"].find((c) => p === `/lentes/${c}`);
  if (catId) {
    const want = CATALOG.frames.filter((f) => f.categories.includes(catId)).map((f) => `${SITE}/lentes/${f.slug}`).sort();
    const list = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap((m) => [JSON.parse(m[1])].flat()).find((n) => n["@type"] === "CollectionPage");
    const got = (list?.mainEntity?.itemListElement ?? []).map((e) => e.url).sort();
    ok(JSON.stringify(got) === JSON.stringify(want), `${p} ItemList holds only ${catId} frames (${got.length} vs ${want.length})`);
    const cards = new Set([...html.matchAll(/<article class="pc">[\s\S]*?href="\/lentes\/([a-z0-9-]+)/g)].map((m) => m[1]));
    ok(cards.size === want.length && [...cards].every((s) => CATALOG.frames.some((f) => f.slug === s && f.categories.includes(catId))), `${p} SSR cards only from ${catId}`);
  }
  ok(desc.length >= 70 && desc.length <= 160, `${p} description ${desc.length}`);
  ok(head.includes(`<link rel="canonical" href="${canon}"/>`), `${p} canonical`);
  ok(new RegExp(`<link rel="alternate" hreflang="es-CR" href="${canon}"`, "i").test(head) && new RegExp(`<link rel="alternate" hreflang="x-default" href="${canon}"`, "i").test(head), `${p} hreflang es-CR + x-default`);
  ok(head.includes('<meta property="og:locale" content="es_CR"/>'), `${p} og:locale es_CR`);
  ok(!BANNED.test(decode(title + desc + attr(head, /<meta property="og:description" content="([^"]*)"/))), `${p} banned word in title/meta`);
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]);
  const found = new Set();
  for (const b of blocks) {
    let data;
    try { data = JSON.parse(b); } catch { ok(false, `${p} JSON-LD does not parse`); continue; }
    ok(!BANNED.test(b), `${p} banned word in JSON-LD`);
    for (const n of walk(data)) { typesOf(n["@type"]).forEach((t) => found.add(t)); checkNode(n, p, html); }
  }
  ok(found.has("Organization") && found.has("WebSite"), `${p} site-wide Organization + WebSite`);
  for (const t of EXPECT[p] ?? []) ok(found.has(t), `${p} lacks ${t} JSON-LD`);
  if (/\/guias\/|\/lentes-y-tratamientos\/|\/lentes\/ninos/.test(p)) {
    const ans = decode(attr(html, /<p class="answer">([\s\S]*?)<\/p>/).replace(/<[^>]+>/g, ""));
    const words = ans.split(/\s+/).filter(Boolean).length;
    ok(words >= 40 && words <= 60, `${p} answer paragraph has ${words} words (want 40 to 60)`);
  }
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) if (!/^\/(_next|fonts|frames|people|api)\//.test(m[1]) && !/\.\w+$/.test(m[1])) links.add(m[1]);
  console.log(String(res.status), p.padEnd(48), `title=${title.length}`, `desc=${desc.length}`, [...found].filter((t) => !["Organization", "OnlineStore", "Optician", "WebSite", "ListItem", "Question", "Answer", "Offer", "Brand", "Country", "AdministrativeArea", "PostalAddress", "AggregateRating", "ContactPoint", "OfferShippingDetails", "DefinedRegion", "ShippingDeliveryTime", "QuantitativeValue", "HowToStep", "HowToTool"].includes(t)).join(","));
}

for (const l of [...links].sort()) {
  const res = await get(l);
  ok(res.status === 200, `internal link ${l} -> ${res.status}`);
}
console.log(`internal links checked: ${links.size}`);

const robots = await (await get("/robots.txt")).text();
ok(/Sitemap: https:\/\/lentespuravida\.com\/sitemap\.xml/.test(robots) && /Allow: \//.test(robots), "robots.txt allows and lists the sitemap");
const groups = robots.split(/\n\s*\n/).map((g) => ({ ua: [...g.matchAll(/User-Agent: (.+)/gi)].map((m) => m[1].trim()), allow: [...g.matchAll(/^Allow: (.+)$/gim)].map((m) => m[1].trim()), disallow: [...g.matchAll(/^Disallow: (.+)$/gim)].map((m) => m[1].trim()) }));
for (const bot of ["*", "OAI-SearchBot", "PerplexityBot", "Google-Extended"]) {
  const g = groups.find((x) => x.ua.includes(bot));
  ok(g && g.allow.includes("/") && !g.disallow.includes("/"), `robots.txt allows ${bot}`);
  for (const priv of ["/admin", "/api/", "/checkout", "/carrito"]) ok(g?.disallow.includes(priv), `robots.txt blocks ${priv} for ${bot}`);
}
for (const p of ["/carrito", "/checkout", "/pedido-recibido"]) {
  const cc = (await get(p)).headers.get("cache-control") ?? "";
  ok(/no-store/.test(cc) && !/s-maxage/.test(cc), `${p} never cached (${cc})`);
}
ok((await get("/pv-data/..%2fadmin")).status === 400, "/pv-data refuses encoded path tricks");
const llms = await get("/llms.txt");
ok(llms.status === 200 && (await llms.text()).includes("SINPE Móvil"), "/llms.txt served");

console.log(fail ? `\n${fail} FAILED` : "\nall SEO checks passed");
process.exit(fail ? 1 : 0);
