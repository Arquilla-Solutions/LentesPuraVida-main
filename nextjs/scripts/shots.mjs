// Milestone screenshots (headless Chrome), full page at 390 (2x) and 1440 (plus the home first screen): home, catalog,
// product, cart with 2 pairs, the 3 checkout steps filled, and the confirmation after a real LOCAL order.
// Ported 2026-12-16 to the EyeBuyDirect style flow: "Escoger lentes" -> lens panel -> cart -> 3 step checkout.
// Needs a running local server:  npm run build && npm run start -- --local-upstream localhost:8787
//   then   BASE=http://localhost:8787 npm run shots
// Meta and wa.me are blocked in the browser; each run places 2 orders in the LOCAL database only.
// The newer scripts/ui-shots.mjs and scripts/flow-shots.mjs cover every page and state; this one keeps the milestone set.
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
const IP = "10.9." + ((Math.random() * 250) | 0) + "." + ((Math.random() * 250) | 0);

await mkdir(OUT, { recursive: true });
await mkdir(COPY, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const problems = [];
const files = [];

async function shoot(page, s, name, fold = false) {
  await page.evaluate(() => document.fonts.ready);
  if (!fold) {
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += Math.round(s.height * 0.6)) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(80); }
    await page.waitForTimeout(800);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    // Full-page shots: show every scroll-reveal block (a real visitor sees them fade in while scrolling).
    await page.evaluate(async () => {
      document.querySelectorAll(".rv").forEach((el) => el.classList.add("is-in"));
      document.querySelectorAll("img[loading=lazy]").forEach((img) => { img.loading = "eager"; });
      await Promise.all([...document.images].map((img) => img.complete || new Promise((r) => { img.onload = img.onerror = r; })));
    });
  } else {
    await page.waitForTimeout(600);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 0) problems.push("[" + name + "-" + s.name + "] horizontal overflow " + overflow + "px");
  // Chrome's full-page capture in phone emulation paints the card side views mid-fade; the live viewport is fine.
  await page.addStyleTag({ content: ".card-track{overflow:hidden!important;scroll-snap-type:none!important}.card-track>.card-shot+.card-shot{display:none!important}*{transition:none!important;animation:none!important}" });
  const file = name + "-" + s.name + (fold ? "-fold" : "") + ".png";
  await page.screenshot({ path: path.join(OUT, file), fullPage: !fold });
  files.push(file);
}

async function addPair(page, o) {
  const panel = page.locator(".lx-panel");
  const pick = async (name) => {
    await panel.locator(".lx-opt", { has: page.locator(".lx-opt-name", { hasText: new RegExp("^" + name + "$") }) }).click();
    await page.waitForTimeout(350);
  };
  await page.goto(BASE + "/lentes/" + o.slug, { waitUntil: "networkidle" });
  await page.locator(".buy .btn-primary", { hasText: "Escoger lentes" }).click();
  await panel.waitFor();
  await page.waitForTimeout(350);
  await pick(o.uso);
  if (o.rx) {
    await pick("Escribirla ahora");
    for (const [label, value] of Object.entries(o.rx)) await panel.getByLabel(label).selectOption(value);
    await panel.getByRole("button", { name: "Guardar receta y seguir" }).click();
  } else {
    await pick("Enviarla después por WhatsApp");
  }
  await page.waitForTimeout(350);
  await pick(o.tint);
  if (o.ar) await panel.locator(".lx-check input").check();
  await panel.getByRole("button", { name: "Seguir" }).click();
  await page.waitForTimeout(350);
  await panel.getByRole("button", { name: "Agregar al carrito" }).click();
  await page.getByRole("dialog", { name: /Su carrito/ }).waitFor();
}

for (const s of SIZES) {
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr, isMobile: s.mobile, hasTouch: s.mobile });
  await ctx.route(/connect\.facebook\.net|facebook\.com\/tr/, (r) => r.abort());
  await ctx.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (r) => r.fulfill({ status: 200, body: "whatsapp (blocked)" }));
  await ctx.route("**/api/order", (r) => r.continue({ headers: { ...r.request().headers(), "cf-connecting-ip": IP } }));
  await ctx.addInitScript(() => { window.fbq = () => {}; });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push("[" + s.name + "] pageerror: " + e.message));
  page.on("console", (m) => m.type() === "error" && !/facebook|ERR_FAILED|Turnstile|challenges/i.test(m.text()) && problems.push("[" + s.name + "] console: " + m.text()));

  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await shoot(page, s, "home", true);
  await shoot(page, s, "home");
  await page.goto(BASE + "/lentes", { waitUntil: "networkidle" });
  await shoot(page, s, "catalog");
  await page.goto(BASE + "/lentes/versus", { waitUntil: "networkidle" });
  await shoot(page, s, "product");

  // Two pairs in the cart through the real product pages and lens panel.
  await addPair(page, { slug: "versus", uso: "Visión sencilla", tint: "Transparente", ar: true,
    rx: { "Esfera, ojo derecho": "-1.25", "Cilindro, ojo derecho": "-0.5", "Eje, ojo derecho": "90", "Esfera, ojo izquierdo": "-1", "Distancia pupilar": "63" } });
  await page.getByRole("button", { name: "Cerrar carrito" }).click();
  await addPair(page, { slug: "bandon", uso: "Progresivos", tint: "Filtro de luz azul" });
  await page.goto(BASE + "/carrito", { waitUntil: "networkidle" });
  await shoot(page, s, "cart");

  await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
  await page.getByLabel("Nombre y apellido").fill("Ana Prueba");
  await page.getByLabel("Número de WhatsApp").fill("8888 1234");
  await page.getByLabel(/Correo electrónico/).fill("ana@example.com");
  await shoot(page, s, "checkout-1-contacto");
  await page.getByRole("button", { name: "Continuar a la entrega" }).click();
  await page.getByLabel("Provincia").waitFor();
  await page.getByLabel("Provincia").selectOption("Cartago");
  await page.getByLabel("Cantón").selectOption("La Unión");
  await page.getByLabel("Distrito").selectOption("Tres Ríos");
  await page.getByLabel(/Otras señas/).fill("Del parque 200 m norte, casa verde");
  await shoot(page, s, "checkout-2-entrega");
  await page.getByRole("button", { name: "Revisar el pedido" }).click();
  await page.getByRole("button", { name: "Confirmar pedido" }).waitFor();
  await shoot(page, s, "checkout-3-confirmar");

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
