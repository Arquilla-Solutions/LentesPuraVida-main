// End-to-end orders through the real UI against the production build on the local Cloudflare runtime.
//   npm run build && npm run start          (wrangler local, LOCAL D1 in .wrangler/state; log to a file)
//   BASE=http://localhost:8787 START_LOG=/tmp/lpv-start.log npm run test:e2e
// Two orders: 1 pair, then 4 pairs on 3 lines ($30 and $45 frames, different lens options, the antirreflejo
// add-on, and all three receta modes). Each goes product -> cart -> checkout (Turnstile test key) -> 201 ->
// confirmation with the ref -> WhatsApp link checked. Then the rows are read back from LOCAL D1, the
// fail-soft email log line is checked, and the admin API must refuse without Access.
// Safety: Meta (connect.facebook.net) and wa.me are blocked in the browser; fbq is a local recorder.
// Output: tests/e2e/last-run.txt. Test orders stay in the LOCAL database only (refs are printed).
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const BASE = process.env.BASE ?? "http://localhost:8787";
const START_LOG = process.env.START_LOG ?? "";
const OUT = new URL("./last-run.txt", import.meta.url);
const lines = [];
let failed = 0;
const log = (...a) => { const s = a.join(" "); lines.push(s); console.log(s); };
const check = (cond, msg) => { log(cond ? "  ok  " : "  FAIL", msg); if (!cond) failed++; };
const POSTS = [];
const IP = `10.${(Math.random() * 250) | 0}.${(Math.random() * 250) | 0}.${(Math.random() * 250) | 0}`;

const d1 = (sql) => {
  const out = execFileSync("npx", ["wrangler", "d1", "execute", "lentes_orders", "--local", "--json", "--command", sql], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  return JSON.parse(out)[0].results;
};

log(`E2E ${new Date().toISOString()} BASE=${BASE}`);
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });

async function newCtx() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.route(/connect\.facebook\.net|facebook\.com\/tr/, (r) => r.abort());
  await ctx.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (r) => r.fulfill({ status: 200, contentType: "text/plain", body: "whatsapp (blocked in tests)" }));
  // Same IP per run for the rate limit, new per run (wrangler dev lets the client set it; Cloudflare overwrites it in production).
  await ctx.route("**/api/order", async (r) => {
    const resp = await r.fetch({ headers: { ...r.request().headers(), "cf-connecting-ip": IP } });
    const text = await resp.text();
    let body = null;
    try { body = JSON.parse(text); } catch {}
    POSTS.push({ status: resp.status(), body });
    await r.fulfill({ response: resp, body: text });
  });
  await ctx.addInitScript(() => {
    const keep = (args) => { try { const l = JSON.parse(sessionStorage.getItem("__fbq") || "[]"); l.push(args); sessionStorage.setItem("__fbq", JSON.stringify(l)); } catch {} };
    window.fbq = function (...args) { keep(args); };
  });
  return ctx;
}

async function addPair(page, slug, color, lensLabel, extraLabels) {
  await page.goto(`${BASE}/lentes/${slug}${color ? `?color=${color}` : ""}`, { waitUntil: "networkidle" });
  await page.locator(".pdp-info .lp-card", { has: page.locator(".lp-name", { hasText: new RegExp(`^${lensLabel}$`) }) }).first().click();
  for (const x of extraLabels) await page.locator(".pdp-info .lp-check", { hasText: x }).first().click();
  await page.getByRole("button", { name: "Agregar al carrito" }).click();
  await page.getByRole("dialog", { name: /Su carrito/ }).waitFor();
}

async function placeOrder(page, fill) {
  POSTS.length = 0;
  const popup = page.waitForEvent("popup", { timeout: 15000 }).catch(() => null);
  await fill(page);
  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  const pop = await popup;
  const popUrl = pop ? pop.url() : "";
  if (pop) await pop.close();
  await page.waitForURL(/\/pedido-recibido/, { timeout: 30000 });
  await page.locator("[data-ref]").waitFor();
  const ref = (await page.locator("[data-ref]").textContent()).trim();
  const waHref = await page.locator("[data-done-wa]").getAttribute("href");
  const fbq = await page.evaluate(() => JSON.parse(sessionStorage.getItem("__fbq") || "[]"));
  return { ref, waHref, popUrl, post: POSTS[0], fbq };
}

async function fillContact(page, { name, wa, email, prov, canton }) {
  await page.getByLabel("Nombre y apellido").fill(name);
  await page.getByLabel("Número de WhatsApp").fill(wa);
  if (email) await page.getByLabel(/Correo electrónico/).fill(email);
  await page.getByLabel("Provincia").selectOption(prov);
  await page.getByLabel("Cantón").selectOption(canton);
}

const msgOf = (href) => decodeURIComponent((href.split("text=")[1] ?? "").replace(/\+/g, " "));

// ---------- Order 1: one pair ----------
log("\n# Order 1: 1 pair (Versus $45, verde mate, visión sencilla + antirreflejo), receta typed, email given");
{
  const ctx = await newCtx();
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await addPair(page, "versus", "matte-green", "Visión sencilla", ["Antirreflejo"]);
  await page.getByRole("link", { name: "Continuar con el pedido" }).click();
  await page.waitForURL(/\/checkout/);
  await page.getByRole("button", { name: "Confirmar pedido" }).waitFor();
  const r = await placeOrder(page, async (p) => {
    await p.locator("#f-od-sph").selectOption("-1.25");
    await p.locator("#f-od-cyl").selectOption("-0.5");
    await p.locator("#f-od-axis").selectOption("90");
    await p.locator("#f-oi-sph").selectOption("-1");
    await p.locator("#f-pd").selectOption("63");
    await fillContact(p, { name: "María Prueba Uno", wa: "8888 7777", email: "maria.prueba@example.com", prov: "San José", canton: "Escazú" });
  });
  check(r.post?.status === 201 && r.post?.body?.ok === true && r.post?.body?.ref === r.ref, `POST /api/order -> ${r.post?.status} ${JSON.stringify(r.post?.body)}`);
  check(/^LPV-[A-Z0-9]{5}$/.test(r.ref), `confirmation shows the ref ${r.ref}`);
  const m = msgOf(r.waHref);
  check(r.waHref.startsWith("https://wa.me/50670030553?text="), "WhatsApp button goes to wa.me/50670030553");
  for (const s of [`Pedido ${r.ref}`, "Lentes Versus", "Color: Verde mate", "Lente: Visión sencilla", "Extras: Antirreflejo", "Sin graduación: $45", "Nombre: María Prueba Uno", "¿Me cotizan el total", "OD: Esf -1.25 · Cil -0.50 · Eje 90", "DP: 63", "Pago: SINPE Móvil"])
    check(m.includes(s), `WhatsApp message has "${s}"`);
  check(msgOf(r.popUrl) === m, "WhatsApp also opened from the tap with the same message");
  const lead = r.fbq.find((a) => a[0] === "track" && a[1] === "Lead");
  check(lead && lead[3]?.eventID === r.ref && lead[2]?.value === 45, `Pixel Lead after the save, eventID=${lead?.[3]?.eventID}`);
  check(!errors.length, `no page errors ${errors.join(" | ")}`);
  globalThis.order1 = r.ref;
  await ctx.close();
}

// ---------- Order 2: 4 pairs on 3 lines ----------
log("\n# Order 2: Bandon $30 x2 (progresivos + filtro azul), November $45 (lectura + fotocromáticos, own typed receta for Mamá), Drums $30 (no estoy seguro, own receta: none); antirreflejo for all; main receta by WhatsApp; no email; transferencia");
{
  const ctx = await newCtx();
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await addPair(page, "bandon", "", "Progresivos", ["Filtro de luz azul"]);
  await page.getByRole("button", { name: /Para la casa/ }).click(); // second-pair nudge: same pair again (qty 2)
  await addPair(page, "november", "tortoise", "Lectura", ["Fotocromáticos"]);
  await addPair(page, "drums", "", "No estoy seguro", []);
  await page.goto(`${BASE}/carrito`, { waitUntil: "networkidle" });
  const cartText = await page.locator(".cart-grid").textContent();
  check(/\$135/.test(cartText) && /4 pares/.test(cartText), "cart: 4 pairs, frame subtotal $135");
  check(!/20%|descuento/i.test(cartText), "cart shows no discount");
  await page.getByRole("link", { name: "Continuar con el pedido" }).click();
  await page.waitForURL(/\/checkout/);
  const r = await placeOrder(page, async (p) => {
    await p.getByLabel(/antirreflejo a todos sus pares/).check();
    await p.locator("fieldset[aria-labelledby='h-rx'] input[value='whatsapp']").check();
    const pairs = p.locator(".rx-pair");
    await pairs.nth(1).getByLabel("Este par usa otra receta").check();
    await pairs.nth(1).getByLabel(/Para quién/).fill("Mamá");
    for (const eye of ["od", "oi"]) {
      await pairs.nth(1).locator(`select[id$='-${eye}-sph']`).selectOption("1.5");
      await pairs.nth(1).locator(`select[id$='-${eye}-add']`).selectOption("2");
    }
    await pairs.nth(2).getByLabel("Este par usa otra receta").check();
    await pairs.nth(2).locator("input[value='none']").check();
    await fillContact(p, { name: "José Prueba Dos", wa: "+506 6000-1234", prov: "Heredia", canton: "Belén" });
    await p.getByLabel(/Transferencia bancaria/).check();
  });
  check(r.post?.status === 201 && r.post?.body?.ref === r.ref, `POST /api/order -> ${r.post?.status} ${JSON.stringify(r.post?.body)}`);
  const m = msgOf(r.waHref);
  for (const s of [`Pedido ${r.ref}`, "*1. Lentes Bandon* (2 pares)", "Lente: Progresivos", "Extras: Filtro de luz azul, Antirreflejo", "Sin graduación: $30 c/u",
    "*2. Lentes November*", "Color: Carey", "Lente: Lectura", "Extras: Fotocromáticos, Antirreflejo", "Sin graduación: $45", "Receta de este par (Mamá):", "Esf +1.50 · Adic +2.00",
    "*3. Lentes Drums*", "No estoy seguro del tipo de lente", "Receta de este par: no tiene, ¿me ayudan?", "Subtotal sin graduación: $135", "Receta (par 1): se la mando por aquí",
    "Nombre: José Prueba Dos", "Envío a: Belén, Heredia", "Pago: Transferencia bancaria", "¿Me cotizan el total"])
    check(m.includes(s), `WhatsApp message has "${s}"`);
  check(!/20%|descuento/i.test(m), "WhatsApp message has no discount line");
  const lead = r.fbq.find((a) => a[0] === "track" && a[1] === "Lead");
  check(lead && lead[3]?.eventID === r.ref && lead[2]?.value === 135 && lead[2]?.num_items === 4, `Pixel Lead eventID=${lead?.[3]?.eventID} value=${lead?.[2]?.value}`);
  check(!errors.length, `no page errors ${errors.join(" | ")}`);
  globalThis.order2 = r.ref;
  await ctx.close();
}
await browser.close();

// ---------- API contract checks (direct) ----------
log("\n# /api/order contract");
{
  const H = { "Content-Type": "application/json", Origin: BASE, "CF-Connecting-IP": IP };
  const g = await fetch(`${BASE}/api/order`);
  check(g.status === 405, `GET -> ${g.status}`);
  const x = await fetch(`${BASE}/api/order`, { method: "POST", headers: { ...H, Origin: "https://evil.example" }, body: "{}" });
  check(x.status === 403, `cross-origin POST -> ${x.status}`);
  const t = await fetch(`${BASE}/api/order`, { method: "POST", headers: { ...H, "Content-Type": "text/plain" }, body: "{}" });
  check(t.status === 415, `non-JSON POST -> ${t.status}`);
  const bad = await fetch(`${BASE}/api/order`, { method: "POST", headers: H, body: JSON.stringify({ type: "order", ref: "LPV-ZZZZZ", extra: 1 }) });
  check(bad.status === 400 && (await bad.json()).ok === false, `unknown field -> ${bad.status}`);
  const again = await fetch(`${BASE}/api/order`, { method: "POST", headers: H, body: JSON.stringify({
    type: "order", ref: globalThis.order1, name: "María Prueba Uno", whatsapp: "88887777", province: "San José", canton: "Escazú",
    prescription: "whatsapp", payment: "SINPE Móvil", items: [{ slug: "versus", color: "Verde mate", lens: "sencilla", extras: [], qty: 1 }], turnstile: "XXXX.DUMMY.TOKEN.XXXX",
  }) });
  const ab = await again.json();
  check(again.status === 200 && ab.ok === true && ab.ref === globalThis.order1, `same ref again -> ${again.status} ${JSON.stringify(ab)} (one order, not two)`);
}

// ---------- Local D1 ----------
log("\n# LOCAL D1 rows");
{
  const o = d1(`SELECT id, ref, status, name, whatsapp, email, province, canton, prescription, rx_json, payment_pref, frame_subtotal FROM orders WHERE ref IN ('${globalThis.order1}', '${globalThis.order2}') ORDER BY id`);
  check(o.length === 2, `2 orders saved (${o.map((r) => r.ref).join(", ")})`);
  const [a, b] = o;
  check(a.frame_subtotal === 45 && a.email === "maria.prueba@example.com" && a.whatsapp === "+50688887777" && a.prescription === "typed" && JSON.parse(a.rx_json).od.axis === 90, `order 1: $45, email, phone, typed receta (${a.frame_subtotal}, ${a.email}, ${a.prescription})`);
  check(b.frame_subtotal === 135 && b.email === "" && b.whatsapp === "+50660001234" && b.prescription === "whatsapp" && b.payment_pref === "Transferencia bancaria", `order 2: $135, no email, phone, receta by WhatsApp, transferencia`);
  const items = d1(`SELECT order_id, position, slug, color, lens, extras_json, qty, frame_price, rx_override_json FROM order_items WHERE order_id IN (${a.id}, ${b.id}) ORDER BY order_id, position`);
  log("  items:", JSON.stringify(items));
  const i2 = items.filter((i) => i.order_id === b.id);
  check(items.filter((i) => i.order_id === a.id).length === 1 && i2.length === 3, "order_items: 1 + 3 lines");
  check(i2[0].slug === "bandon" && i2[0].qty === 2 && i2[0].frame_price === 30 && i2[1].frame_price === 45 && i2[2].frame_price === 30, "prices from the catalog: 30 x2, 45, 30");
  check(i2.every((i) => JSON.parse(i.extras_json).includes("antirreflejo")), "antirreflejo add-on on every pair");
  check(i2[0].rx_override_json === null && JSON.parse(i2[1].rx_override_json).for === "Mamá" && JSON.parse(i2[1].rx_override_json).rx.od.add === 2 && JSON.parse(i2[2].rx_override_json).prescription === "none", "per-pair recetas saved (pair 2 typed for Mamá, pair 3 none)");
  const ev = d1(`SELECT order_id, kind, to_status, actor FROM order_events WHERE order_id IN (${a.id}, ${b.id})`);
  check(ev.length === 2 && ev.every((e) => e.kind === "created" && e.to_status === "no_pagado" && e.actor === "web"), "order_events: one 'created' per order");
}

// ---------- Fail-soft email + admin ----------
log("\n# Email (no RESEND_API_KEY locally) and admin");
if (START_LOG) {
  await new Promise((r) => setTimeout(r, 1500));
  const s = readFileSync(START_LOG, "utf8");
  for (const ref of [globalThis.order1, globalThis.order2]) check(s.includes(`order email skipped ref=${ref} reason=no RESEND_API_KEY`), `fail-soft email log for ${ref}`);
} else log("  (START_LOG not set: email log not checked)");
for (const p of ["/api/admin/orders", "/api/admin/meta", "/admin"]) {
  const res = await fetch(`${BASE}${p}`);
  check(res.status === 403, `${p} without Access -> ${res.status}`);
}

log(`\nTest orders left in the LOCAL database only: ${globalThis.order1}, ${globalThis.order2}`);
log(failed ? `\n${failed} CHECK(S) FAILED` : "\nALL E2E CHECKS PASSED");
writeFileSync(OUT, lines.join("\n") + "\n");
process.exit(failed ? 1 : 0);
