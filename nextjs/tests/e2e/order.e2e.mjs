// End-to-end orders through the real UI against the production build on the local Cloudflare runtime.
//   npm run build && npm run start          (wrangler local, LOCAL D1 in .wrangler/state; log to a file)
//   BASE=http://localhost:8787 START_LOG=/tmp/lpv-start.log npm run test:e2e
// Ported 2026-12-16 to the EyeBuyDirect style flow: product page "Escoger lentes" -> lens panel (Uso, Receta,
// Color, Grosor, Resumen) -> cart drawer -> 3 step checkout (Contacto, Entrega, Confirmar). Each pair carries its own
// receta, chosen in the panel; the old checkout receta questions and the "antirreflejo for all" box are gone, so
// antirreflejo is ticked on the panel's Grosor step and the pair with no receta uses "Sin receta".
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
  await ctx.route("**/api/capi", (r) => r.abort()); // no server events to Meta either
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

const pause = (page, ms = 350) => page.waitForTimeout(ms);

// Product page -> lens panel -> choices -> cart drawer.
async function addPair(page, o) {
  const panel = page.locator(".lx-panel");
  const pick = async (name) => {
    await panel.locator(".lx-opt", { has: page.locator(".lx-opt-name", { hasText: new RegExp("^" + name + "$") }) }).click();
    await pause(page);
  };
  await page.goto(BASE + "/lentes/" + o.slug + (o.color ? "?color=" + o.color : ""), { waitUntil: "networkidle" });
  await page.locator(".buy .btn-primary", { hasText: "Escoger lentes" }).click();
  await panel.waitFor();
  await pause(page);
  await pick(o.uso);
  if (o.uso !== "Sin receta") {
    if (o.rx) {
      await pick("Escribirla ahora");
      for (const [label, value] of Object.entries(o.rx)) await panel.getByLabel(label).selectOption(value);
      await panel.getByRole("button", { name: "Guardar receta y seguir" }).click();
      await pause(page);
    } else {
      await pick("Enviarla después por WhatsApp");
    }
  }
  await pick(o.tint);
  if (o.uso !== "Sin receta") {
    if (o.thick) await pick(o.thick);
    if (o.ar) await panel.locator(".lx-check input").check();
    await panel.getByRole("button", { name: "Seguir" }).click();
    await pause(page);
  }
  await panel.getByRole("button", { name: "Agregar al carrito" }).click();
  await page.getByRole("dialog", { name: /Su carrito/ }).waitFor();
}

async function closeDrawer(page) {
  await page.getByRole("button", { name: "Cerrar carrito" }).click();
  await pause(page);
}

// 3 step checkout: Contacto -> Entrega -> Confirmar (payment) -> Confirmar pedido.
async function placeOrder(page, c) {
  POSTS.length = 0;
  await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
  await page.getByLabel("Nombre y apellido").fill(c.name);
  await page.getByLabel("Número de WhatsApp").fill(c.wa);
  await page.getByLabel(/Correo electrónico/).fill(c.email ?? "jose.prueba@example.com"); // email required since 2026-12-16
  await page.getByRole("button", { name: "Continuar a la entrega" }).click();
  await page.getByLabel("Provincia").waitFor();
  await page.getByLabel("Provincia").selectOption(c.prov);
  await page.getByLabel("Cantón").selectOption(c.canton);
  await page.getByLabel("Distrito").selectOption(c.distrito);
  await page.getByLabel(/Otras señas/).fill(c.senas ?? "Del parque 200 m norte, casa verde");
  await page.getByRole("button", { name: "Revisar el pedido" }).click();
  await page.getByRole("button", { name: "Confirmar pedido" }).waitFor();
  if (c.payment) await page.getByLabel(c.payment).check();
  const popup = page.waitForEvent("popup", { timeout: 15000 }).catch(() => null);
  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  const pop = await popup;
  const popUrl = pop ? pop.url() : "";
  if (pop) await pop.close();
  await page.waitForURL(/\/pedido-recibido/, { timeout: 30000 });
  await page.locator("[data-ref]").waitFor();
  const ref = (await page.locator("[data-ref]").textContent()).trim();
  const waHref = await page.locator("[data-done-wa]").getAttribute("href");
  const message = await page.evaluate(() => { try { return JSON.parse(localStorage.getItem("lpv_last_order") || "{}").message || ""; } catch { return ""; } });
  const fbq = await page.evaluate(() => JSON.parse(sessionStorage.getItem("__fbq") || "[]"));
  return { ref, waHref, popUrl, post: POSTS[0], fbq, message };
}

const msgOf = (href) => decodeURIComponent((href.split("text=")[1] ?? "").replace(/\+/g, " "));

// ---------- Required fields (2026-12-16) ----------
log("\n# Required fields: empty contact and address steps show errors and do not advance");
{
  const ctx = await newCtx();
  const page = await ctx.newPage();
  await addPair(page, { slug: "versus", uso: "Sin receta", tint: "Transparente" });
  await page.goto(BASE + "/checkout", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Continuar a la entrega" }).click();
  await page.waitForTimeout(300);
  const errs = await page.locator(".field-err").allTextContents();
  check(errs.length === 3, "contact step: 3 errors when empty (" + errs.join(" | ") + ")");
  check(await page.getByRole("heading", { name: "Sus datos" }).isVisible(), "contact step stays on empty submit");
  await page.getByLabel("Nombre y apellido").fill("Ana Prueba");
  await page.getByLabel("Número de WhatsApp").fill("8888 1234");
  await page.getByRole("button", { name: "Continuar a la entrega" }).click();
  await page.waitForTimeout(300);
  check((await page.locator("#e-email").textContent().catch(() => "")) === "Escriba su correo electrónico.", "missing email is refused");
  await page.getByLabel(/Correo electrónico/).fill("ana@example.com");
  await page.getByRole("button", { name: "Continuar a la entrega" }).click();
  await page.getByLabel("Provincia").waitFor();
  await page.getByRole("button", { name: "Revisar el pedido" }).click();
  await page.waitForTimeout(300);
  const errs2 = await page.locator(".field-err").allTextContents();
  check(errs2.length === 4, "address step: 4 errors when empty (" + errs2.join(" | ") + ")");
  await page.getByLabel("Provincia").selectOption("Cartago");
  await page.getByLabel("Cantón").selectOption("La Unión");
  const opts = await page.getByLabel("Distrito").locator("option").allTextContents();
  check(opts.includes("Tres Ríos"), "distrito list for La Unión includes Tres Ríos (" + (opts.length - 1) + " distritos)");
  await page.getByLabel("Distrito").selectOption("Tres Ríos");
  await page.getByLabel("Provincia").selectOption("Heredia");
  check((await page.getByLabel("Cantón").inputValue()) === "" && (await page.getByLabel("Distrito").inputValue()) === "", "changing provincia resets cantón and distrito");
  await ctx.close();
}
function errors0() { return false; }

// ---------- Order 1: one pair ----------
log("\n# Order 1: 1 pair (Versus $45, verde mate, visión sencilla + antirreflejo), receta typed, email given");
{
  const ctx = await newCtx();
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await addPair(page, {
    slug: "versus", color: "matte-green", uso: "Visión sencilla", tint: "Transparente", ar: true,
    rx: { "Esfera, ojo derecho": "-1.25", "Cilindro, ojo derecho": "-0.5", "Eje, ojo derecho": "90", "Esfera, ojo izquierdo": "-1", "Distancia pupilar": "63" },
  });
  const r = await placeOrder(page, { name: "María Prueba Uno", wa: "8888 7777", email: "maria.prueba@example.com", prov: "San José", canton: "Escazú", distrito: "San Rafael" });
  check(r.post?.status === 201 && r.post?.body?.ok === true && r.post?.body?.ref === r.ref, "POST /api/order -> " + r.post?.status + " " + JSON.stringify(r.post?.body));
  check(/^LPV-[A-Z0-9]{5}$/.test(r.ref), "confirmation shows the ref " + r.ref);
  const m = r.message;
  check(r.waHref.startsWith("https://wa.me/50685867060?text=") && msgOf(r.waHref).includes(r.ref), "small WhatsApp link goes to wa.me/50685867060 with the order number " + r.ref);
  for (const s of ["Pedido " + r.ref, "Lentes Versus", "Color: Verde mate", "Lentes: Visión sencilla · Transparente · Estándar · Antirreflejo", "Sin graduación: $45", "Nombre: María Prueba Uno", "¿Me confirman el precio", "OD: Esf -1.25 Cil -0.50 Eje 90", "DP: 63", "Pago: SINPE Móvil"])
    check(m.includes(s), 'WhatsApp message has "' + s + '"');
  check(r.popUrl === "", "checkout no longer opens WhatsApp; the thank-you page is the end");
  for (const part of ["Escazú", "San Rafael", "Del parque 200 m norte, casa verde"]) check(m.includes(part), 'WhatsApp message has the address part "' + part + '"');
  const lead = r.fbq.find((a) => a[0] === "track" && a[1] === "Lead");
  check(lead && lead[3]?.eventID === r.ref && lead[2]?.value === 45, "Pixel Lead after the save, eventID=" + lead?.[3]?.eventID);
  check(!errors.length, "no page errors " + errors.join(" | "));
  globalThis.order1 = r.ref;
  await ctx.close();
}

// ---------- Order 2: 4 pairs on 3 lines ----------
log("\n# Order 2: Bandon $30 x2 (progresivos + filtro azul), November $45 (lectura + fotocromáticos, own typed receta), Drums $30 (sin receta); antirreflejo on the graduated pairs; main receta by WhatsApp; no email; transferencia");
{
  const ctx = await newCtx();
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await addPair(page, { slug: "bandon", uso: "Progresivos", tint: "Filtro de luz azul", ar: true });
  const drawer = page.getByRole("dialog", { name: /Su carrito/ });
  await drawer.getByRole("button", { name: "Uno más" }).first().click(); // second pair of the same line (qty 2)
  await pause(page);
  await closeDrawer(page);
  await addPair(page, {
    slug: "november", color: "tortoise", uso: "Lectura", tint: "Fotocromáticos", ar: true,
    rx: { "Esfera, ojo derecho": "1.5", "Esfera, ojo izquierdo": "1.5", "Adición, ojo derecho": "2", "Adición, ojo izquierdo": "2" },
  });
  await closeDrawer(page);
  await addPair(page, { slug: "drums", uso: "Sin receta", tint: "Transparente" });
  await page.goto(BASE + "/carrito", { waitUntil: "networkidle" });
  const cartText = await page.locator("main").textContent();
  check(/\$135/.test(cartText) && /4 pares/.test(cartText), "cart: 4 pairs, frame subtotal $135");
  check(!/20%|descuento/i.test(cartText), "cart shows no discount");
  const r = await placeOrder(page, { name: "José Prueba Dos", wa: "+506 6000-1234", email: "jose.prueba@example.com", prov: "Heredia", canton: "Belén", distrito: "San Antonio", payment: /Transferencia bancaria/ });
  check(r.post?.status === 201 && r.post?.body?.ref === r.ref, "POST /api/order -> " + r.post?.status + " " + JSON.stringify(r.post?.body));
  const m = r.message;
  check(r.waHref.startsWith("https://wa.me/50685867060?text=") && msgOf(r.waHref).includes(r.ref), "small WhatsApp link goes to wa.me/50685867060 with the order number " + r.ref);
  for (const s of ["Pedido " + r.ref, "*1. Lentes Bandon* (2 pares)", "Lentes: Progresivos · Filtro de luz azul · Estándar · Antirreflejo", "Sin graduación: $30 c/u", "Receta: se la mando por aquí",
    "*2. Lentes November*", "Color: Carey", "Lentes: Lectura · Fotocromáticos · Estándar · Antirreflejo", "Sin graduación: $45", "OD: Esf +1.50 Adic +2.00",
    "*3. Lentes Drums*", "Lentes: Sin receta · Transparente · Estándar", "Receta: no lleva receta", "Subtotal sin graduación: $135",
    "Nombre: José Prueba Dos", "Envío a: Del parque 200 m norte, casa verde, San Antonio, Belén, Heredia", "Pago: Transferencia bancaria", "¿Me confirman el precio"])
    check(m.includes(s), 'WhatsApp message has "' + s + '"');
  check(!/20%|descuento/i.test(m), "WhatsApp message has no discount line");
  const lead = r.fbq.find((a) => a[0] === "track" && a[1] === "Lead");
  check(lead && lead[3]?.eventID === r.ref && lead[2]?.value === 135 && lead[2]?.num_items === 4, "Pixel Lead eventID=" + lead?.[3]?.eventID + " value=" + lead?.[2]?.value);
  check(!errors.length, "no page errors " + errors.join(" | "));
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
    type: "order", ref: globalThis.order1, name: "María Prueba Uno", whatsapp: "88887777", email: "maria.prueba@example.com", province: "San José", canton: "Escazú", district: "San Rafael", address_line: "Del parque 200 m norte, casa verde",
    prescription: "whatsapp", payment: "SINPE Móvil", items: [{ slug: "versus", color: "Verde mate", lens: "sencilla", extras: [], qty: 1 }], turnstile: "XXXX.DUMMY.TOKEN.XXXX",
  }) });
  const ab = await again.json();
  check(again.status === 200 && ab.ok === true && ab.ref === globalThis.order1, `same ref again -> ${again.status} ${JSON.stringify(ab)} (one order, not two)`);
}

// ---------- Local D1 ----------
log("\n# LOCAL D1 rows");
{
  const o = d1(`SELECT id, ref, status, name, whatsapp, email, province, canton, prescription, rx_json, payment_pref, frame_subtotal, district, address_line FROM orders WHERE ref IN ('${globalThis.order1}', '${globalThis.order2}') ORDER BY id`);
  check(o.length === 2, `2 orders saved (${o.map((r) => r.ref).join(", ")})`);
  const [a, b] = o;
  check(a.frame_subtotal === 45 && a.email === "maria.prueba@example.com" && a.whatsapp === "+50688887777" && a.prescription === "typed" && JSON.parse(a.rx_json).od.axis === 90, `order 1: $45, email, phone, typed receta (${a.frame_subtotal}, ${a.email}, ${a.prescription})`);
  check(b.frame_subtotal === 135 && b.email === "jose.prueba@example.com" && b.whatsapp === "+50660001234" && b.prescription === "whatsapp" && b.payment_pref === "Transferencia bancaria", `order 2: $135, email (required), phone, receta by WhatsApp, transferencia`);
  const items = d1(`SELECT order_id, position, slug, color, lens, extras_json, qty, frame_price, rx_override_json FROM order_items WHERE order_id IN (${a.id}, ${b.id}) ORDER BY order_id, position`);
  log("  items:", JSON.stringify(items));
  const i2 = items.filter((i) => i.order_id === b.id);
  check(items.filter((i) => i.order_id === a.id).length === 1 && i2.length === 3, "order_items: 1 + 3 lines");
  check(i2[0].slug === "bandon" && i2[0].qty === 2 && i2[0].frame_price === 30 && i2[1].frame_price === 45 && i2[2].frame_price === 30, "prices from the catalog: 30 x2, 45, 30");
  check([i2[0], i2[1]].every((i) => JSON.parse(i.extras_json).includes("antirreflejo")), "antirreflejo add-on on the graduated pairs");
  const ov = (i) => (i.rx_override_json ? JSON.parse(i.rx_override_json) : null);
  check(ov(i2[0])?.prescription === "whatsapp" && ov(i2[1])?.prescription === "typed" && ov(i2[1]).rx.od.add === 2 && ov(i2[2])?.prescription === "none", "per-pair recetas saved (pair 1 by WhatsApp, pair 2 typed, pair 3 none)");
  check(a.district === "San Rafael" && /casa verde/.test(a.address_line ?? ""), "order 1: distrito and señas saved (" + a.district + " / " + a.address_line + ")");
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
