// Copied from ../tests/tracking.test.ts; runs against the Next.js port.
// Pixel Lead should fire only after /api/order confirms the save. Run: npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { initPixel, orderWasSaved, pageView, track } from "../src/lib/tracking.ts";

const res = (status: number, body?: unknown, raw?: string) =>
  new Response(raw ?? (body === undefined ? null : JSON.stringify(body)), {
    status,
    headers: { "Content-Type": "application/json" },
  });

test("orderWasSaved: 201 with ok:true counts as saved", async () => {
  assert.equal(await orderWasSaved(res(201, { ok: true, ref: "LPV-ABCDE" })), true);
});

test("orderWasSaved: idempotent already-saved 200 with ok:true counts as saved", async () => {
  assert.equal(await orderWasSaved(res(200, { ok: true, ref: "LPV-ABCDE" })), true);
});

test("orderWasSaved: Turnstile 403 is not a Lead", async () => {
  assert.equal(await orderWasSaved(res(403, { ok: false, error: "turnstile" })), false);
});

test("orderWasSaved: validation 400, rate limit 429 and save failed 500 are not a Lead", async () => {
  assert.equal(await orderWasSaved(res(400, { ok: false, error: "name characters" })), false);
  assert.equal(await orderWasSaved(res(429, { ok: false, error: "slow down" })), false);
  assert.equal(await orderWasSaved(res(500, { ok: false, error: "save failed" })), false);
});

test("orderWasSaved: ok is not true, or the body is not JSON, is not a Lead", async () => {
  assert.equal(await orderWasSaved(res(201, { ok: false })), false);
  assert.equal(await orderWasSaved(res(200, { ok: false })), false);
  assert.equal(await orderWasSaved(res(200, {})), false);
  assert.equal(await orderWasSaved(res(201, undefined, "not-json")), false);
  assert.equal(await orderWasSaved(new Response(null, { status: 201 })), false);
});

/** A browser with a stub fbq and fetch: what the Pixel and /api/capi each receive. */
function browser(path: string, search = "") {
  const pixel: unknown[][] = [];
  const server: { url: string; init: RequestInit; body: any }[] = [];
  const g = globalThis as any;
  g.location = { pathname: path, search, origin: "https://lentespuravida.com" };
  g.window = { __lpvPixel: true, fbq: (...a: unknown[]) => pixel.push(a) };
  g.sessionStorage = { getItem: () => JSON.stringify({ fbclid: "stored_click" }) };
  g.fetch = async (url: string, init: RequestInit) => { server.push({ url, init, body: JSON.parse(String(init.body)) }); return new Response("{}"); };
  return { pixel, server };
}

test("every funnel event sends the same event_id to the Pixel and /api/capi", () => {
  const { pixel, server } = browser("/lentes/bandon");
  for (const e of ["ViewContent", "AddToCart", "InitiateCheckout", "Contact"]) track(e, { content_type: "product" });
  track("Contact", {}, "LPV-AB23");
  // The landing page's PageView goes out first, once.
  assert.deepEqual(pixel.map((c) => c[1]), ["PageView", "ViewContent", "AddToCart", "InitiateCheckout", "Contact", "Contact"]);
  assert.equal(server.length, 6);
  pageView("/lentes/bandon"); // SiteRuntime's idle start, later: no second PageView
  assert.equal(pixel.length, 6);
  server.forEach((s, i) => {
    assert.equal(s.url, "/api/capi");
    assert.equal(s.init.keepalive, true);
    assert.equal(s.body.event_name, pixel[i][1]);
    assert.equal(s.body.event_id, (pixel[i][3] as { eventID: string }).eventID);
    assert.equal(s.body.fbclid, "stored_click");
  });
  assert.match(server[0].body.event_id, /^lpv-[0-9a-f-]{36}$/);
  assert.equal(server[5].body.event_id, "LPV-AB23");
  assert.equal(new Set(server.map((s) => s.body.event_id)).size, 6);
});

test("Lead keeps the order code and is not sent to /api/capi", () => {
  const { pixel, server } = browser("/checkout");
  track("Lead", {}, "LPV-ABCDE");
  assert.deepEqual(pixel.find((c) => c[1] === "Lead")![3], { eventID: "LPV-ABCDE" });
  assert.deepEqual(server.map((s) => s.body.event_name), ["PageView"]);
});

test("Purchase reaches the Pixel with the order code and never /api/capi", () => {
  const { pixel, server } = browser("/checkout");
  const params = { value: 30, currency: "USD" };
  track("Lead", params, "LPV-ABCDE");
  server.length = 0;
  track("Purchase", params, "LPV-ABCDE");
  assert.deepEqual(pixel.at(-1), ["track", "Purchase", params, { eventID: "LPV-ABCDE" }]);
  assert.equal(server.length, 0);
});

test("initPixel: disablePushState is true on a new fbq, before init", () => {
  const g = globalThis as any;
  const scripts: unknown[] = [];
  g.window = {};
  g.document = { createElement: () => ({}), head: { append: (s: unknown) => scripts.push(s) } };
  initPixel();
  assert.equal(g.window.fbq.disablePushState, true);
  assert.equal(g.window.fbq.allowDuplicatePageViews, true);
  assert.equal(g.window.fbq.queue.filter((c: unknown[]) => c[0] === "init").length, 1);
  assert.equal(scripts.length, 1);
});

test("initPixel: disablePushState is true on an fbq that was already there, set before init", () => {
  const g = globalThis as any;
  const atInit: unknown[] = [];
  const fbq: any = (...a: unknown[]) => { if (a[0] === "init") atInit.push(fbq.disablePushState); else fbq.disablePushState = false; };
  g.window = { fbq };
  initPixel();
  initPixel();
  assert.equal(fbq.disablePushState, true);
  assert.deepEqual(atInit, [true]);
});

test("PageView once per path change, never on /admin", () => {
  const { pixel, server } = browser("/");
  pageView("/"); pageView("/"); pageView("/lentes"); pageView("/lentes"); pageView("/");
  assert.deepEqual(pixel.map((c) => c[1]), ["PageView", "PageView", "PageView"]);
  assert.equal(server.length, 3);
  const admin = browser("/admin/orders");
  pageView("/admin/orders");
  track("Contact");
  assert.equal(admin.pixel.length + admin.server.length, 0);
});
