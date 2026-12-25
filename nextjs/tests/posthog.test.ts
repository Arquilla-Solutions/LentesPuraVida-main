// PostHog (POSTHOG_TRACKING_PLAN.md): the /pv-data first-party proxy (only /pv-data/*, cookies stripped, path tricks
// refused, /admin never touched), the property scrubber (no names, phones, emails, addresses or receta values), the
// no-key no-op, and the wiring in the components (events, privacy classes, never on /admin). Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import path from "node:path";
import { handlePostHogProxy, posthogRoute, proxyRequest } from "../src/lib/posthog-proxy.ts";
import { POSTHOG_CONFIG, capture, isAdminPath, posthogKey, sanitizeProps, scrubEvent } from "../src/lib/posthog.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (p: string) => readFileSync(path.join(ROOT, p), "utf8");
const route = (p: string) => posthogRoute(new URL(`https://lentespuravida.com${p}`));

test("proxy: only /pv-data/* is ours; /admin, /api and pages are left alone", () => {
  for (const p of ["/", "/admin", "/admin/pv-data/e", "/api/order", "/lentes/bandon", "/pv-datax/e", "/pv-dat", "/PV-DATA/e"]) {
    assert.deepEqual(route(p), { kind: "none" }, p);
  }
  // The URL parser resolves dot segments (also %2e%2e) first: these are just /admin, handled and guarded by the site.
  assert.deepEqual(route("/pv-data/../admin"), { kind: "none" });
  assert.deepEqual(route("/pv-data/%2e%2e/admin"), { kind: "none" });
});

test("proxy: static and array go to the assets host, everything else to the API host, query kept", () => {
  assert.deepEqual(route("/pv-data/static/lazy-recorder.js?v=1.467.3"), { kind: "forward", target: "https://us-assets.i.posthog.com/static/lazy-recorder.js?v=1.467.3" });
  assert.deepEqual(route("/pv-data/array/phc_x/config.js"), { kind: "forward", target: "https://us-assets.i.posthog.com/array/phc_x/config.js" });
  assert.deepEqual(route("/pv-data/e/?ip=0&_=1"), { kind: "forward", target: "https://us.i.posthog.com/e/?ip=0&_=1" });
  assert.deepEqual(route("/pv-data/s/"), { kind: "forward", target: "https://us.i.posthog.com/s/" });
  assert.deepEqual(route("/pv-data/flags/?v=2"), { kind: "forward", target: "https://us.i.posthog.com/flags/?v=2" });
});

test("proxy: path traversal and encoded tricks are refused", () => {
  for (const p of ["/pv-data", "/pv-data/", "/pv-data/..%2fadmin", "/pv-data/%2E.%2Fadmin", "/pv-data/static/..%5c..%5cadmin", "/pv-data/e%2f..%2f..%2fadmin", "/pv-data/static//evil", "/pv-data/e/%00", "/pv-data/%E0%A4%A"]) {
    assert.deepEqual(route(p), { kind: "refuse" }, p);
  }
});

test("proxy: cookies and credentials are stripped, the visitor IP is passed on, the body goes through", async () => {
  const req = new Request("https://lentespuravida.com/pv-data/e/", {
    method: "POST",
    headers: { cookie: "lpv=1; ph_x=2", authorization: "Bearer x", "cf-access-jwt-assertion": "jwt", "cf-connecting-ip": "201.191.1.2", "content-type": "application/json", "user-agent": "UA" },
    body: '{"event":"x"}',
  });
  const out = proxyRequest(req, "https://us.i.posthog.com/e/");
  assert.equal(out.url, "https://us.i.posthog.com/e/");
  assert.equal(out.method, "POST");
  assert.equal(out.headers.get("cookie"), null);
  assert.equal(out.headers.get("authorization"), null);
  assert.equal(out.headers.get("cf-access-jwt-assertion"), null);
  assert.equal(out.headers.get("x-forwarded-for"), "201.191.1.2");
  assert.equal(out.headers.get("user-agent"), "UA");
  assert.equal(await out.text(), '{"event":"x"}');
});

test("proxy handler: forwards, drops Set-Cookie, refuses bad paths and methods without calling PostHog", async () => {
  const calls: Request[] = [];
  const fake = (async (r: Request) => { calls.push(r); return new Response("ok", { status: 200, headers: { "set-cookie": "a=b", "content-type": "text/plain" } }); }) as typeof fetch;
  assert.equal(await handlePostHogProxy(new Request("https://lentespuravida.com/admin"), fake), null);
  assert.equal(await handlePostHogProxy(new Request("https://lentespuravida.com/lentes"), fake), null);
  assert.equal(calls.length, 0);

  const ok = await handlePostHogProxy(new Request("https://lentespuravida.com/pv-data/e/", { method: "POST", body: "x", headers: { cookie: "s=1" } }), fake);
  assert.equal(ok?.status, 200);
  assert.equal(ok?.headers.get("set-cookie"), null);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://us.i.posthog.com/e/");
  assert.equal(calls[0].headers.get("cookie"), null);

  assert.equal(await handlePostHogProxy(new Request("https://lentespuravida.com/pv-data/%2e%2e/admin"), fake), null, "resolves to /admin: not ours");
  assert.equal((await handlePostHogProxy(new Request("https://lentespuravida.com/pv-data/..%2fadmin"), fake))?.status, 400);
  assert.equal((await handlePostHogProxy(new Request("https://lentespuravida.com/pv-data/e/", { method: "PUT", body: "x" }), fake))?.status, 405);
  assert.equal((await handlePostHogProxy(new Request("https://lentespuravida.com/pv-data/e/", { method: "DELETE" }), fake))?.status, 405);
  assert.equal(calls.length, 1);
  const broken = (async () => { throw new Error("down"); }) as typeof fetch;
  assert.equal((await handlePostHogProxy(new Request("https://lentespuravida.com/pv-data/e/"), broken))?.status, 502);
});

test("worker: the proxy answers before vinext and the admin check", () => {
  const w = read("worker.ts");
  assert.match(w, /handlePostHogProxy\(request\)/);
  assert.ok(w.indexOf("handlePostHogProxy(request)") < w.indexOf("inner.fetch(request"), "proxy must run first");
});

test("scrubber: never sends names, phones, emails, addresses or receta values", () => {
  const out = sanitizeProps({
    slug: "bandon", frame: "Bandon", color: "Negro", price: 30, pairs: 2, saved: true, placement: "product", order_code: "LPV-AB12",
    name: "María Pérez", nombre: "María", phone: "88887777", whatsapp: "+506 8888 7777", email: "a@b.cr", address: "200 m norte",
    provincia: "San José", canton: "Escazú", rx: "x", receta: "x", rx_override: "x", sph: -2.25, cyl: -0.5, axis: 90, add: 2, dp: 62, pd: 62,
    od: "x", oi: "x", notes: "x", message: "x",
    sneaky: "write me at maria@gmail.com", phoneish: "8888-7777", intl: "+1 305 555 0100",
    nested: { name: "x" },
    extras: ["antirreflejo", "uv", "maria@gmail.com"],
    utm_campaign: "120212345678901234", utm_content: "120219876543210000",
  });
  assert.deepEqual(out, {
    slug: "bandon", frame: "Bandon", color: "Negro", price: 30, pairs: 2, saved: true, placement: "product", order_code: "LPV-AB12",
    extras: ["antirreflejo", "uv"],
    utm_campaign: "120212345678901234", utm_content: "120219876543210000",
  });
  assert.equal(sanitizeProps({ page: "x".repeat(500) }).page?.toString().length, 200);
});

test("ad params from the landing page stay on later events, still sanitized", () => {
  const g = globalThis as any;
  const prev = g.sessionStorage;
  const fbclid = "IwAR" + "a1".repeat(120);
  g.sessionStorage = { getItem: () => JSON.stringify({ utm_source: "fb", utm_medium: "cpc", utm_campaign: "120212345678901234", utm_term: "a@b.cr", fbclid, gclid: "g1", landing: "/", extra: "x" }) };
  try {
    const out = scrubEvent({ event: "added_to_cart", properties: { slug: "bandon", utm_source: undefined, name: "María" } })!.properties!;
    assert.deepEqual(out, { slug: "bandon", utm_source: "fb", utm_medium: "cpc", utm_campaign: "120212345678901234", fbclid, gclid: "g1" });
    assert.equal(scrubEvent({ event: "$pageview", properties: { utm_source: "newer" } })!.properties!.utm_source, "newer");
    assert.deepEqual(scrubEvent({ event: "$snapshot", properties: {} })!.properties, {});
  } finally {
    g.sessionStorage = prev;
  }
});

test("no key = no-op: nothing loads, capture never throws", () => {
  const prev = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  delete process.env.NEXT_PUBLIC_POSTHOG_KEY;
  assert.equal(posthogKey(), "");
  process.env.NEXT_PUBLIC_POSTHOG_KEY = "   ";
  assert.equal(posthogKey(), "");
  if (prev === undefined) delete process.env.NEXT_PUBLIC_POSTHOG_KEY; else process.env.NEXT_PUBLIC_POSTHOG_KEY = prev;
  assert.doesNotThrow(() => capture("frame_viewed", { slug: "bandon" }));
});

test("never on /admin, however it is spelled", () => {
  for (const p of ["/admin", "/admin/", "/admin/orders", "/ADMIN", "/%61dmin", "//admin", "\\admin"]) assert.equal(isAdminPath(p), true, p);
  for (const p of ["/", "/lentes", "/administracion", "/guias/admin"]) assert.equal(isAdminPath(p), false, p);
});

test("init settings: own domain, privacy masks, no flags or surveys", () => {
  assert.equal(POSTHOG_CONFIG.api_host, "/pv-data");
  assert.equal(POSTHOG_CONFIG.ui_host, "https://us.posthog.com");
  assert.equal(POSTHOG_CONFIG.capture_pageview, "history_change");
  assert.equal(POSTHOG_CONFIG.person_profiles, "identified_only");
  assert.equal(POSTHOG_CONFIG.advanced_disable_flags, true);
  assert.equal(POSTHOG_CONFIG.disable_surveys, true);
  assert.deepEqual(POSTHOG_CONFIG.session_recording, { maskAllInputs: true, maskTextSelector: ".ph-mask", blockSelector: ".ph-no-capture", recordCrossOriginIframes: false });
  const src = read("src/lib/posthog.ts");
  assert.match(src, /process\.env\.NEXT_PUBLIC_POSTHOG_KEY\?\.trim\(\) \|\| ""/);
  assert.match(src, /import\("posthog-js\/dist\/module\.slim"\)/);
  assert.match(src, /transport: "sendBeacon"/);
  assert.match(read("package.json"), /"posthog-js": "\d+\.\d+\.\d+"/, "posthog-js pinned to an exact version");
});

test("no PostHog project key or secret committed anywhere", () => {
  const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
    const p = path.join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|mjs|json|jsonc|txt|md|css)$/.test(n) ? [p] : [];
  });
  const files = [...walk(path.join(ROOT, "app")), ...walk(path.join(ROOT, "src")), ...walk(path.join(ROOT, "tests")), ...["worker.ts", "wrangler.jsonc", "next.config.ts", "vite.config.ts", "package.json", ".dev.vars.example"].map((f) => path.join(ROOT, f)).filter(existsSync)];
  const hits = files.filter((f) => /phc_[A-Za-z0-9]{20,}|phx_[A-Za-z0-9]{20,}/.test(readFileSync(f, "utf8")));
  assert.deepEqual(hits.map((f) => path.relative(ROOT, f)), []);
  assert.doesNotMatch(read("wrangler.jsonc"), /POSTHOG/);
});

test("events from the tracking plan are wired where they happen", () => {
  const wired: [string, string][] = [
    ["src/components/SiteRuntime.tsx", "whatsapp_clicked"],
    ["src/components/product/ProductHero.tsx", "frame_viewed"],
    ["src/components/product/ProductHero.tsx", "frame_color_changed"],
    ["src/components/catalog/CatalogBrowser.tsx", "catalog_filter_used"],
    ["src/components/catalog/CatalogBrowser.tsx", "catalog_sort_changed"],
    ["src/components/lens/LensPanelHost.tsx", "lens_builder_started"],
    ["src/components/lens/LensPanel.tsx", "lens_builder_step"],
    ["src/components/lens/LensPanel.tsx", "lens_builder_closed"],
    ["src/components/lens/LensPanel.tsx", "added_to_cart"],
    ["src/components/cart/CartDrawerBody.tsx", "cart_viewed"],
    ["src/components/cart/CartPage.tsx", "cart_viewed"],
    ["src/components/cart/CartList.tsx", "cart_item_removed"],
    ["src/components/checkout/Checkout.tsx", "checkout_started"],
    ["src/components/checkout/Checkout.tsx", "checkout_step"],
    ["src/components/checkout/Checkout.tsx", "checkout_error"],
    ["src/components/checkout/Checkout.tsx", "order_submitted"],
    ["src/components/checkout/Confirmation.tsx", "order_confirmed_viewed"],
    ["src/components/checkout/Confirmation.tsx", "whatsapp_clicked"],
  ];
  for (const [f, ev] of wired) assert.match(read(f), new RegExp(`"${ev}"`), `${f} lacks ${ev}`);
  assert.match(read("src/components/checkout/Confirmation.tsx"), /placement: "thank-you"/);
  // Started with the Pixel, after load + idle, and never on /admin.
  const rt = read("src/components/SiteRuntime.tsx");
  assert.match(rt, /initPostHog\(\)/);
  assert.match(rt, /isAdminPath\(location\.pathname\)/);
  // Event props never use a personal key (frame names go in "frame", never "name").
  for (const [f] of wired) assert.doesNotMatch(read(f), /capture(Beacon)?\("[a-z_]+", \{[^}]*\b(name|phone|whatsapp|email|address|rx):/, f);
});

test("privacy classes: receta blocked, personal details masked", () => {
  assert.match(read("src/components/lens/RxForm.tsx"), /className="rxf ph-no-capture"/);
  assert.match(read("src/components/lens/LensPanel.tsx"), /lx-photo-pick ph-no-capture/);
  const co = read("src/components/checkout/Checkout.tsx");
  assert.equal((co.match(/className="ph-mask"/g) ?? []).length, 2, "contact + delivery recap masked");
  assert.match(co, /co-pair-rx num ph-mask/);
  const done = read("src/components/checkout/Confirmation.tsx");
  assert.match(done, /<span className="ph-mask">\{first\}<\/span>/);
  assert.match(done, /<span className="ph-mask">\{order\.whatsapp\}<\/span>/);
  assert.match(done, /<dd className="ph-mask">/);
  assert.match(read("app/privacidad/page.tsx"), /Usamos PostHog para entender cómo se usa el sitio/);
});

test("CSP stays tight: PostHog is same origin, no posthog.com hosts allowed", () => {
  const csp = read("src/lib/security-headers.ts");
  assert.doesNotMatch(csp, /posthog/i);
});

test("scrubber: PostHog's distinct_id and token survive; PII keys and phone-like props do not", () => {
  const distinct_id = "019412345678-abcd-7123-8901-234567890123";
  const token = "phc_test12345678901234";
  const out = scrubEvent({ event: "x", properties: { distinct_id, token, phone: "8888 7777", ref: "50688887777", email: "a@b.cr", slug: "bandon" } })!;
  assert.equal(out.properties!.distinct_id, distinct_id);
  assert.equal(out.properties!.token, token);
  assert.equal(out.properties!.slug, "bandon");
  for (const k of ["phone", "ref", "email"]) assert.ok(!(k in out.properties!), k);
});
