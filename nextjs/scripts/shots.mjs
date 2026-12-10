// Milestone screenshots (headless Chrome), full page at 390 (2x) and 1440 (plus the home first screen): home, catalog, product, cart with
// 2 pairs, checkout filled, and the confirmation after a real LOCAL order. Needs a running local server:
//   npm run build && npm run start   then   BASE=http://localhost:8787 npm run shots
// Meta and wa.me are blocked in the browser; each run places 2 orders in the LOCAL database only.
import { chromium } from "playwright-core";
import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.BASE ?? "http://localhost:8787";
const OUT = process.env.OUT ?? "/workspace/out/lentes-nextjs/shots";
const COPY = process.env.COPY ?? "/workspace/lentes-artifacts/nextjs-shots";
const SIZES = [
  { name: "390", width: 390, height: 844, dpr: 2, mobile: true },
  { name: "1440", width: 1440, height: 900, dpr: 1, mobile: false },
];
const IP = `10.9.${(Math.random() * 250) | 0}.${(Math.random() * 250) | 0}`;

await mkdir(OUT, { recursive: true });
await mkdir(COPY, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const problems = [];
const files = [];

async function shoot(page, s, name) {
  await page.evaluate(() => document.fonts.ready);
  const h = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < h; y += Math.round(s.height * 0.6)) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(80); }
  await page.waitForTimeout(800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) problems.push(`[${name}-${s.name}] horizontal overflow ${overflow}px`);
  // Chrome's full-page capture in phone emulation paints the card side views mid-fade and keeps the fixed
  // phone bar on screen; the live viewport is fine (checked). For the capture only: front views, no fixed bar.
  await page.addStyleTag({ content: ".card-track{overflow:hidden!important;scroll-snap-type:none!important}.card-track>.card-shot+.card-shot{display:none!important}.pdp-bar{display:none!important}*{transition:none!important}" });
  const file = `${name}-${s.name}.png`;
  await page.screenshot({ path: path.join(OUT, file), fullPage: true });
  files.push(file);
}

for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr, isMobile: s.mobile, hasTouch: s.mobile });
  await ctx.route(/connect\.facebook\.net|facebook\.com\/tr/, (r) => r.abort());
  await ctx.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (r) => r.fulfill({ status: 200, body: "whatsapp (blocked)" }));
  await ctx.route("**/api/order", (r) => r.continue({ headers: { ...r.request().headers(), "cf-connecting-ip": IP } }));
  await ctx.addInitScript(() => { window.fbq = () => {}; });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`[${s.name}] pageerror: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/facebook|ERR_FAILED|Turnstile|challenges/i.test(m.text()) && problems.push(`[${s.name}] console: ${m.text()}`));

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  // First screen as a shopper sees it (no scroll), then the full page.
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(OUT, `home-${s.name}-fold.png`) });
  files.push(`home-${s.name}-fold.png`);
  await shoot(page, s, "home");
  await page.goto(`${BASE}/lentes`, { waitUntil: "networkidle" });
  await shoot(page, s, "catalog");
  await page.goto(`${BASE}/lentes/versus`, { waitUntil: "networkidle" });
  await shoot(page, s, "product");

  // Two pairs in the cart through the real product pages.
  for (const [slug, lens, extra] of [["versus", "Visión sencilla", "Antirreflejo"], ["bandon", "Progresivos", "Filtro de luz azul"]]) {
    await page.goto(`${BASE}/lentes/${slug}`, { waitUntil: "networkidle" });
    await page.locator(".pdp-info .lp-card", { has: page.locator(".lp-name", { hasText: new RegExp(`^${lens}$`) }) }).first().click();
    await page.locator(".pdp-info .lp-check", { hasText: extra }).first().click();
    await page.locator(".buy button[type=submit]").click();
    await page.getByRole("dialog", { name: /Su carrito/ }).waitFor();
  }
  await page.goto(`${BASE}/carrito`, { waitUntil: "networkidle" });
  await shoot(page, s, "cart");

  await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
  await page.locator("fieldset[aria-labelledby='h-rx'] input[value='whatsapp']").check();
  await page.getByLabel("Nombre y apellido").fill("Ana Prueba");
  await page.getByLabel("Número de WhatsApp").fill("8888 1234");
  await page.getByLabel(/Correo electrónico/).fill("ana@example.com");
  await page.getByLabel("Provincia").selectOption("Cartago");
  await page.getByLabel("Cantón").selectOption("La Unión");
  await shoot(page, s, "checkout");

  const popup = page.waitForEvent("popup", { timeout: 10000 }).catch(() => null);
  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  const pop = await popup;
  if (pop) await pop.close();
  await page.waitForURL(/\/pedido-recibido/, { timeout: 30000 });
  await page.locator("[data-ref]").waitFor();
  await shoot(page, s, "confirmation");
  await ctx.close();
}
await browser.close();
for (const f of files) await copyFile(path.join(OUT, f), path.join(COPY, f));
console.log(files.join("\n"));
console.log(problems.length ? problems.join("\n") : "no page errors, no horizontal overflow");
