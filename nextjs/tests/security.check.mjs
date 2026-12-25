// Security headers + CSP check against the built Worker (security sweep 2026-12-10).
//   npm run build && npm run start      then      BASE=http://localhost:8787 npm run test:security
// 1. Headers: every kind of answer (prerendered page, dynamic page, 404, redirect, API, admin, static files)
//    carries HSTS, nosniff, frame denial, and the right CSP / Referrer-Policy.
// 2. CSP in a real browser: home, catalog, product, cart, checkout (Turnstile TEST key renders) with the REAL
//    Meta Pixel script loaded. Every request to www.facebook.com (the beacons) is aborted, so no event reaches
//    Meta; CSP is checked by the browser before the request, so a violation still shows. Fails on any CSP
//    violation, any page error, or if hydration / the Pixel / Turnstile did not start.
import { chromium } from "playwright-core";

const BASE = process.env.BASE ?? "http://localhost:8787";
let failed = 0;
const check = (cond, msg) => { console.log(cond ? "  ok  " : "  FAIL", msg); if (!cond) failed++; };

// ---------- 1. Headers ----------
const PAGE = { csp: /^default-src 'self'; script-src 'self' 'unsafe-inline' https:\/\/connect\.facebook\.net https:\/\/challenges\.cloudflare\.com;.*frame-ancestors 'none'/, ref: "strict-origin-when-cross-origin" };
const API = { csp: /^default-src 'none'; frame-ancestors 'none'/, ref: "no-referrer" };
const CASES = [
  ["/", PAGE], ["/lentes", PAGE], ["/lentes/versus", PAGE], ["/checkout", PAGE], ["/pedido-recibido", PAGE],
  ["/no-existe", PAGE], ["/lentes/ninos", PAGE], ["/robots.txt", PAGE], ["/sitemap.xml", PAGE],
  ["/api/order", API], ["/admin", API], ["/api/admin/orders", API], ["/%61dmin", API],
];
console.log(`Security check ${new Date().toISOString()} BASE=${BASE}`);
for (const [path, want] of CASES) {
  const r = await fetch(BASE + path, { redirect: "manual" });
  const h = r.headers;
  const ok = h.get("strict-transport-security") === "max-age=31536000; includeSubDomains" &&
    h.get("x-content-type-options") === "nosniff" && h.get("x-frame-options") === "DENY" &&
    /camera=\(\)/.test(h.get("permissions-policy") ?? "") &&
    want.csp.test(h.get("content-security-policy") ?? "") && h.get("referrer-policy") === want.ref;
  check(ok, `${path} ${r.status} headers`);
}
// Files the asset store serves without the Worker (public/_headers).
for (const path of ["/fonts/figtree-latin-wght-normal.woff2", "/frames/versus/clear/front.avif"]) {
  const r = await fetch(BASE + path);
  const h = r.headers;
  check(h.get("strict-transport-security")?.startsWith("max-age=31536000") && h.get("x-content-type-options") === "nosniff",
    `${path} ${r.status} static headers`);
}

// ---------- 2. CSP in the browser ----------
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
await ctx.route(/^https:\/\/www\.facebook\.com\//, (r) => r.abort());
await ctx.route(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//, (r) => r.abort());
await ctx.route("**/api/order", (r) => r.abort()); // never place an order here
await ctx.route("**/api/capi", (r) => r.abort()); // and no server events to Meta
await ctx.addInitScript(() => {
  window.__csp = [];
  document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
});
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) errors.push(m.text()); });

for (const path of ["/", "/lentes", "/lentes/versus", "/carrito", "/checkout"]) {
  await page.goto(BASE + path, { waitUntil: "networkidle" });
  await page.waitForTimeout(path === "/" ? 6000 : 1500); // Pixel loads when the browser is idle
  const v = await page.evaluate(() => window.__csp);
  check(v.length === 0, `${path} no CSP violations ${v.length ? JSON.stringify(v) : ""}`);
  if (path === "/lentes/versus") {
    // New flow (2026-12-15): "Escoger lentes" opens the lens panel; a pair with no receta goes Uso, Color, Resumen.
    await page.locator(".buy .btn-primary", { hasText: "Escoger lentes" }).click();
    const panel = page.locator(".lx-panel");
    await panel.waitFor();
    for (const name of ["Sin receta", "Transparente"]) {
      await page.waitForTimeout(350);
      await panel.locator(".lx-opt", { has: page.locator(".lx-opt-name", { hasText: new RegExp("^" + name + "$") }) }).click();
    }
    await page.waitForTimeout(350);
    await panel.getByRole("button", { name: "Agregar al carrito" }).click();
    const open = await page.getByRole("dialog", { name: /Su carrito/ }).waitFor({ timeout: 5000 }).then(() => true, () => false);
    check(open, "hydrated: Agregar al carrito opens the cart drawer");
  }
}
const pixel = await page.evaluate(() => typeof window.fbq === "function" && typeof window.fbq.callMethod === "function");
check(pixel, "Meta Pixel script (fbevents.js) loaded and running under the CSP");
await page.waitForFunction(() => typeof window.turnstile?.render === "function", null, { timeout: 15000 }).catch(() => {});
const turnstile = await page.evaluate(() => typeof window.turnstile?.render === "function");
check(turnstile, "Turnstile api.js loaded on /checkout under the CSP");
// The widget's iframe lives in a closed shadow root; a token from the TEST key proves the iframe ran.
const token = await page.waitForFunction(
  () => [...document.querySelectorAll("input[name='cf-turnstile-response']")].some((i) => i.value),
  null, { timeout: 20000 },
).then(() => true, () => false);
check(token, "Turnstile iframe (frame-src) ran and returned a token");
check(errors.length === 0, `no page errors or CSP console messages ${errors.length ? JSON.stringify(errors.slice(0, 5)) : ""}`);
await browser.close();

console.log(failed ? `${failed} security check(s) FAILED` : "all security checks passed");
process.exit(failed ? 1 : 0);
