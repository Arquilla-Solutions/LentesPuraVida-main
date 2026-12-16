// Screenshots of the order flow (lens panel, cart, 3-step checkout, confirmation, menus) at 390 (2x) and 1440.
// Needs a running local server:  npm run build && npm run start -- --local-upstream localhost:8787   then
//   BASE=http://localhost:8787 node scripts/flow-shots.mjs
// (--local-upstream: wrangler.jsonc has the custom-domain routes, so without it local requests look like
// lentespuravida.com and the Turnstile TEST secret is refused, as it should be on the real host.)
// Meta and wa.me are blocked in the browser. Each run places one order per width in the LOCAL database only.
// Writes the /api/order bodies it sent to OUT/order-bodies.json so they can be checked against local D1.
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const BASE = process.env.BASE ?? "http://localhost:8787";
const OUT = process.env.OUT ?? "/workspace/research/lpv-new-flow";
const PHOTO = process.env.RX_PHOTO ?? "/tmp/lpv-rx-sample.png";
const SIZES = [
  { name: "390", width: 390, height: 844, dpr: 2, mobile: true },
  { name: "1440", width: 1440, height: 900, dpr: 1, mobile: false },
];
const IP = `10.8.${(Math.random() * 250) | 0}.${(Math.random() * 250) | 0}`;
const ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;

await mkdir(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const problems = [];
const files = [];
const bodies = [];

for (const s of SIZES) {
  if (ONLY && !ONLY.test(s.name)) continue;
  const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: s.dpr, isMobile: s.mobile, hasTouch: s.mobile });
  await ctx.route(/connect\.facebook\.net|facebook\.com\/tr/, (r) => r.abort());
  await ctx.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (r) => r.fulfill({ status: 200, body: "whatsapp (blocked)" }));
  await ctx.route("**/api/order", (r) => { bodies.push(JSON.parse(r.request().postData() || "{}")); return r.continue({ headers: { ...r.request().headers(), "cf-connecting-ip": IP } }); });
  await ctx.addInitScript(() => { window.fbq = () => {}; });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => problems.push(`[${s.name}] pageerror: ${e.message}`));
  page.on("console", (m) => m.type() === "error" && !/facebook|ERR_FAILED|Turnstile|challenges|403/i.test(m.text()) && problems.push(`[${s.name}] console: ${m.text()}`));

  // Same number for the same screen at both widths.
  const ORDER = ["product", "product_full", "lens_1_uso", "lens_2_receta", "lens_3_receta-escrita", "lens_4_color", "lens_5_grosor",
    "lens_6_resumen", "lens_7_receta-foto", "cart_drawer_2-pares", "lens_8_editar-desde-carrito", "cart_page_2-pares",
    "checkout_1_contacto", "checkout_2_entrega", "checkout_3_confirmar", "confirmacion", "menu_todos-los-lentes",
    "menu_tipos-de-lentes", "menu_open_todos", "lens_9_grosor-receta-fuerte"];
  const shot = async (what, full = false) => {
    await page.evaluate(() => document.fonts.ready);
    // Full-page shots: show every scroll-reveal block (a real visitor sees them fade in while scrolling).
    if (full) await page.evaluate(async () => {
      document.querySelectorAll(".rv").forEach((el) => el.classList.add("is-in"));
      document.querySelectorAll("img[loading=lazy]").forEach((img) => { img.loading = "eager"; });
      await Promise.all([...document.images].map((img) => img.complete || new Promise((r) => { img.onload = img.onerror = r; })));
    });
    await page.waitForTimeout(350);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (overflow > 0) problems.push(`[${what}-${s.name}] horizontal overflow ${overflow}px`);
    const file = `${String(ORDER.indexOf(what) + 1).padStart(2, "0")}_${what}_${s.name}.png`;
    await page.screenshot({ path: path.join(OUT, file), fullPage: full });
    files.push(file);
  };
  const panel = page.locator(".lx-panel");
  const pick = (name) => panel.locator(".lx-opt", { has: page.locator(".lx-opt-name", { hasText: new RegExp(`^${name}$`) }) }).click();

  // Menus first (clean cart).
  await page.goto(`${BASE}/lentes/november`, { waitUntil: "networkidle" });
  if (!s.mobile) {
    for (const label of ["Todos los lentes", "Tipos de lentes"]) {
      await page.locator(".main-nav-top", { hasText: label }).hover();
      await page.locator(".main-nav-item.is-open .mega").waitFor();
      await shot(`menu_${label.toLowerCase().replace(/\s+/g, "-")}`);
      await page.mouse.move(700, 800);
      await page.waitForTimeout(300);
    }
  } else {
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await page.locator(".menu-row", { hasText: "Todos los lentes" }).click();
    await shot("menu_open_todos");
    await page.getByRole("button", { name: "Cerrar menú" }).click();
  }

  // 1. Product page.
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot("product");
  await shot("product_full", true);

  // 2. Pair 1: Progresivos, typed receta with ADD, fotocromáticos, más delgado + antirreflejo.
  await page.locator(".buy .btn-primary", { hasText: "Escoger lentes" }).click();
  await panel.waitFor();
  await shot("lens_1_uso");
  await pick("Progresivos");
  await shot("lens_2_receta");
  await pick("Escribirla ahora");
  await panel.getByLabel("Esfera, ojo derecho").selectOption("-1.25");
  await panel.getByLabel("Cilindro, ojo derecho").selectOption("-0.5");
  await panel.getByLabel("Eje, ojo derecho").selectOption("90");
  await panel.getByLabel("Esfera, ojo izquierdo").selectOption("-1");
  await panel.getByLabel("Adición, ojo derecho").selectOption("2");
  await panel.getByLabel("Adición, ojo izquierdo").selectOption("2");
  await panel.getByLabel("Distancia pupilar").selectOption("63");
  await shot("lens_3_receta-escrita");
  await panel.getByRole("button", { name: "Guardar receta y seguir" }).click();
  await shot("lens_4_color");
  await pick("Fotocromáticos");
  await pick("Más delgado");
  await panel.locator(".lx-check input").check();
  await shot("lens_5_grosor");
  await panel.getByRole("button", { name: "Seguir" }).click();
  await shot("lens_6_resumen");
  await panel.getByRole("button", { name: "Agregar al carrito" }).click();
  await page.getByRole("dialog", { name: /Su carrito/ }).waitFor();
  await page.getByRole("button", { name: "Cerrar carrito" }).click();

  // 3. Pair 2 on another frame: Visión sencilla, receta by photo, luz azul, estándar.
  await page.goto(`${BASE}/lentes/versus`, { waitUntil: "networkidle" });
  await page.locator(".buy .btn-primary").click();
  await panel.waitFor();
  await pick("Visión sencilla");
  await pick("Subir foto de la receta");
  await panel.locator(".lx-file input").setInputFiles(PHOTO);
  await panel.locator(".lx-photo-pick img").waitFor();
  await shot("lens_7_receta-foto");
  await panel.getByRole("button", { name: "Seguir" }).click();
  await pick("Filtro de luz azul");
  await pick("Estándar");
  await panel.getByRole("button", { name: "Seguir" }).click();
  await panel.getByRole("button", { name: "Agregar al carrito" }).click();
  await page.getByRole("dialog", { name: /Su carrito/ }).waitFor();
  await page.waitForTimeout(300);
  await shot("cart_drawer_2-pares");

  // Editar lentes from the drawer reopens the panel at the summary.
  await page.locator(".drawer .ci-link", { hasText: "Editar lentes" }).first().click();
  await panel.waitFor();
  await shot("lens_8_editar-desde-carrito");
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await page.getByRole("button", { name: "Cerrar carrito" }).click();

  await page.goto(`${BASE}/carrito`, { waitUntil: "networkidle" });
  await shot("cart_page_2-pares", true);

  // 4. Checkout in three steps.
  await page.goto(`${BASE}/checkout`, { waitUntil: "networkidle" });
  await page.getByLabel("Nombre y apellido").fill("Ana Prueba");
  await page.getByLabel("Número de WhatsApp").fill("8888 1234");
  await page.getByLabel(/Correo electrónico/).fill("ana@example.com");
  await shot("checkout_1_contacto");
  await page.getByRole("button", { name: "Continuar a la entrega" }).click();
  await page.getByLabel("Provincia").selectOption("Cartago");
  await page.getByLabel("Cantón").selectOption("La Unión");
  await page.getByLabel("Distrito").selectOption("Tres Ríos");
  await page.getByLabel(/Otras señas/).fill("Del parque 200 m norte, casa verde");
  await shot("checkout_2_entrega");
  await page.getByRole("button", { name: "Revisar el pedido" }).click();
  await shot("checkout_3_confirmar", true);

  const popup = page.waitForEvent("popup", { timeout: 10000 }).catch(() => null);
  await page.getByRole("button", { name: "Confirmar pedido" }).click();
  const pop = await popup;
  if (pop) await pop.close();
  await page.waitForURL(/\/pedido-recibido/, { timeout: 30000 });
  await page.locator("[data-ref]").waitFor();
  await shot("confirmacion", true);

  // Strong receta (SPH -6.50): Grosor preselects Más delgado, Estándar greyed out, one plain line. Not added to the cart.
  await page.goto(`${BASE}/lentes/november`, { waitUntil: "networkidle" });
  await page.locator(".buy .btn-primary").click();
  await panel.waitFor();
  await pick("Visión sencilla");
  await pick("Escribirla ahora");
  await panel.getByLabel("Esfera, ojo derecho").selectOption("-6.5");
  await panel.getByLabel("Esfera, ojo izquierdo").selectOption("-6");
  await panel.getByRole("button", { name: "Guardar receta y seguir" }).click();
  await pick("Transparente");
  await shot("lens_9_grosor-receta-fuerte");
  await ctx.close();
}
await browser.close();
await writeFile(path.join(OUT, "order-bodies.json"), JSON.stringify(bodies.map(({ turnstile, ...b }) => b), null, 2));
console.log(files.join("\n"));
console.log(problems.length ? problems.join("\n") : "no page errors, no horizontal overflow");
