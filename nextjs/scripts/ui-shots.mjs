// Screenshots of every static page (first screen + full page), the phone menu, the filter sheet, the empty cart and
// the footer, at 390 (2x) and 1440. Pairs with scripts/flow-shots.mjs (lens panel, cart, checkout, confirmation).
// Needs a running local server (see the header of flow-shots.mjs), then:
//   BASE=http://localhost:8797 OUT=/workspace/research/ui-polish-dec15/before node scripts/ui-shots.mjs
// Reports page errors and horizontal overflow. Meta and wa.me are blocked; no order is placed.
import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.BASE ?? "http://localhost:8797";
const OUT = process.env.OUT ?? "/workspace/research/ui-polish-dec15/shots";
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
const SIZES = [
  { name: "390", width: 390, height: 844, dpr: 2, mobile: true },
  { name: "1440", width: 1440, height: 900, dpr: 1, mobile: false },
];
const PAGES = [
  ["home", "/"],
  ["lentes", "/lentes"],
  ["lentes-mujer", "/lentes/mujer"],
  ["lentes-hombre", "/lentes/hombre"],
  ["lentes-unisex", "/lentes/unisex"],
  ["lentes-ninos", "/lentes/ninos"],
  ["forma-redondos", "/lentes/forma/redondos"],
  ["pdp-november", "/lentes/november"],
  ["pdp-versus", "/lentes/versus"],
  ["pdp-bandon", "/lentes/bandon"],
  ["como-funciona", "/como-funciona"],
  ["tipos-de-lentes", "/lentes-y-tratamientos"],
  ["tipo-progresivos", "/lentes-y-tratamientos/progresivos"],
  ["guias", "/guias"],
  ["guia-dp", "/guias/distancia-pupilar"],
  ["sobre-nosotros", "/sobre-nosotros"],
  ["envios", "/envios-y-garantia"],
  ["privacidad", "/privacidad"],
  ["carrito-vacio", "/carrito"],
  ["404", "/no-existe"],
];

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const problems = [];
const files = [];
for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr, isMobile: s.mobile, hasTouch: s.mobile });
  await ctx.route(/connect\.facebook\.net|facebook\.com\/tr/, (r) => r.abort());
  await ctx.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (r) => r.fulfill({ status: 200, body: "whatsapp (blocked)" }));
  await ctx.addInitScript(() => { window.fbq = () => {}; });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`[${s.name}] pageerror: ${e.message}`));
  const shot = async (name, full = false) => {
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) problems.push(`[${name}-${s.name}] horizontal overflow ${overflow}px`);
    const file = `${name}_${s.name}.png`;
    await page.screenshot({ path: path.join(OUT, file), fullPage: full });
    files.push(file);
  };
  // Full-page shots: scroll through once so every [data-reveal] block and lazy image is in.
  const settle = async () => {
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); }
      document.querySelectorAll("img[loading=lazy]").forEach((img) => { img.loading = "eager"; });
      await Promise.all([...document.images].map((img) => img.complete || new Promise((r) => { img.onload = img.onerror = r; })));
      document.querySelectorAll(".rv, [data-reveal]").forEach((el) => el.classList.add("is-in"));
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(700);
  };
  for (const [name, url] of PAGES) {
    if (ONLY && !ONLY.test(name)) continue;
    await page.goto(BASE + url, { waitUntil: "networkidle" });
    await shot(`${name}_top`);
    await settle();
    await shot(`${name}_full`, true);
  }
  if (!ONLY || ONLY.test("extra")) {
    await page.goto(BASE + "/", { waitUntil: "networkidle" });
    await page.locator(".site-footer").scrollIntoViewIfNeeded();
    await page.waitForTimeout(700);
    await shot("footer");
    if (s.mobile) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.getByRole("button", { name: "Abrir menú" }).click();
      await page.waitForTimeout(400);
      await shot("menu-phone_closed-sections");
      await page.locator(".menu-row", { hasText: "Tipos de lentes" }).click();
      await shot("menu-phone_tipos");
      await page.getByRole("button", { name: "Cerrar menú" }).click();
      await page.goto(BASE + "/lentes", { waitUntil: "networkidle" });
      await page.locator(".cat-filter-btn").first().click();
      await page.waitForTimeout(400);
      await shot("lentes_filtros-sheet");
      // Product page scrolled past the main button: the sticky bar.
      await page.goto(BASE + "/lentes/november", { waitUntil: "networkidle" });
      await page.evaluate(() => window.scrollTo(0, 900));
      await page.waitForTimeout(600);
      await shot("pdp-november_sticky-bar");
    } else {
      await page.goto(BASE + "/lentes/november", { waitUntil: "networkidle" });
      await page.locator(".pdp-shot").first().click();
      await page.waitForTimeout(400);
      await shot("pdp-november_zoom");
    }
  }
  await ctx.close();
}
await browser.close();
console.log(`${files.length} shots in ${OUT}`);
console.log(problems.length ? problems.join("\n") : "no page errors, no horizontal overflow");
